import { supabase } from '../lib/supabase';
import { ChildData } from '../components/screencomponents/parent/dashboard/ChildStatusCard';
import { getCache, setCache, invalidateCache } from '../lib/dataCache';
import { readPersistentCache, writePersistentCache } from '../lib/persistentCache';
export type { ChildData };

export interface ParentProfileData {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinedDate: string;
  role: string;
  bus: string;
}

export interface AssignedDriverDetails {
  driverName: string;
  driverUserId?: string;
  phone: string;
  vehicleName: string;
  plateNumber: string;
  licenseNumber: string;
  route: string;
  photoUrl?: string;
}

// Cache TTLs
const MEM_TTL_CHILDREN = 60_000;       // 1 minute in-memory
const PERSIST_TTL_CHILDREN = 300_000;  // 5 minutes AsyncStorage

const childrenCacheKey = (parentId?: string) => `children_${parentId || 'anon'}`;

/**
 * Fetches all registered children for this parent from Supabase `students` table,
 * joined with assigned vehicle and driver data.
 * Results are cached (in-memory + AsyncStorage) to avoid re-fetching on tab switches.
 */
export const getParentChildren = async (
  parentId?: string,
  parentName?: string,
  schoolId?: string
): Promise<ChildData[]> => {
  const key = childrenCacheKey(parentId);

  // 1. Memory hit (zero latency)
  const mem = getCache<ChildData[]>(key, MEM_TTL_CHILDREN);
  if (mem) return mem;

  // 2. AsyncStorage warm-start hit — return immediately and refresh in background
  const persisted = await readPersistentCache<ChildData[]>(key, PERSIST_TTL_CHILDREN);
  if (persisted) {
    setCache(key, persisted);
    // Background refresh — don't await
    _fetchFreshChildren(parentId, parentName, schoolId, key).catch(() => {});
    return persisted;
  }

  // 3. Full network fetch
  return _fetchFreshChildren(parentId, parentName, schoolId, key);
};

/** Internal: performs the real Supabase query and stores results in both cache layers. */
const _fetchFreshChildren = async (
  parentId?: string,
  parentName?: string,
  schoolId?: string,
  key?: string
): Promise<ChildData[]> => {
  const cacheKey = key || childrenCacheKey(parentId);
  try {
    let query = supabase.from('students').select('*');

    if (schoolId) {
      query = query.eq('school_id', schoolId);
    }

    if (parentId) {
      query = query.or(`parent_id.eq.${parentId},parent_name.ilike.%${parentName || ''}%`);
    }

    const { data: studentsData, error } = await query;
    if (error) throw error;

    if (!studentsData || studentsData.length === 0) {
      return [];
    }

    // Fetch driver lookup map
    const driverNames = Array.from(new Set(studentsData.map((s) => s.driver).filter(Boolean)));
    const vehicleNames = Array.from(new Set(studentsData.map((s) => s.vehicle).filter(Boolean)));

    const [driversRes, vehiclesRes] = await Promise.all([
      driverNames.length > 0
        ? supabase.from('drivers').select('*').in('name', driverNames)
        : Promise.resolve({ data: [] }),
      vehicleNames.length > 0
        ? supabase.from('vehicles').select('*').in('name', vehicleNames)
        : Promise.resolve({ data: [] }),
    ]);

    const driversMap: Record<string, any> = {};
    (driversRes.data || []).forEach((d) => {
      driversMap[d.name.toLowerCase()] = d;
    });

    const vehiclesMap: Record<string, any> = {};
    (vehiclesRes.data || []).forEach((v) => {
      vehiclesMap[v.name.toLowerCase()] = v;
    });

    const result: ChildData[] = studentsData.map((s, index) => {
      const dKey = (s.driver || '').toLowerCase();
      const vKey = (s.vehicle || '').toLowerCase();

      const matchedDriver = driversMap[dKey];
      const matchedVehicle = vehiclesMap[vKey];

      const driverPhone = matchedDriver?.phone || s.driver_phone || 'N/A';
      const driverName = matchedDriver?.name || s.driver || 'N/A';
      const vehiclePlate = matchedVehicle?.reg_no || 'N/A';
      const vehicleDisplay = s.vehicle ? `${s.vehicle} (${vehiclePlate})` : `Assigned Van (${vehiclePlate})`;

      let status = (s.status as any) || 'Waiting';
      if (status === 'Picked up') status = 'En route';

      return {
        id: s.id,
        name: s.name,
        grade: `${s.class_grade || 'Grade'}${s.section ? ' - Section ' + s.section : ''}`,
        studentCode: s.student_code ? s.student_code.replace('#', '') : `${1480 + index}`,
        vehicle: vehicleDisplay,
        driverName,
        driverPhone,
        status,
        etaMinutes: status === 'En route' ? 7 : status === 'Waiting' ? 15 : 0,
        pickupTime: `07:${25 + index * 10} AM`,
        stopAddress: s.stop || s.address || 'N/A',
      };
    });
    // Store in both cache layers before returning
    setCache(cacheKey, result);
    writePersistentCache(cacheKey, result).catch(() => {});
    return result;
  } catch (err) {
    console.error('Failed to load parent children from Supabase:', err);
    return [];
  }
};

/**
 * Fetches the guardian profile from Supabase `parents` table.
 * Cached for 10 minutes in memory and 1 hour in AsyncStorage.
 */
export const getParentProfileData = async (
  parentId?: string,
  fallbackPhone?: string
): Promise<ParentProfileData> => {
  const key = `parent_profile_${parentId || fallbackPhone || 'anon'}`;
  const MEM_TTL = 600_000;      // 10 minutes
  const PERSIST_TTL = 3_600_000; // 1 hour

  // Memory hit
  const mem = getCache<ParentProfileData>(key, MEM_TTL);
  if (mem) return mem;

  // AsyncStorage warm-start hit
  const persisted = await readPersistentCache<ParentProfileData>(key, PERSIST_TTL);
  if (persisted) {
    setCache(key, persisted);
    _fetchFreshProfile(parentId, fallbackPhone, key).catch(() => {});
    return persisted;
  }

  return _fetchFreshProfile(parentId, fallbackPhone, key);
};

const _fetchFreshProfile = async (
  parentId?: string,
  fallbackPhone?: string,
  key?: string
): Promise<ParentProfileData> => {
  const cacheKey = key || `parent_profile_${parentId || fallbackPhone || 'anon'}`;
  try {
    let query = supabase.from('parents').select('*');
    if (parentId) {
      query = query.eq('id', parentId);
    } else if (fallbackPhone) {
      query = query.eq('phone', fallbackPhone);
    }

    const { data } = await query.maybeSingle();

    const formattedDate = data?.created_at
      ? new Date(data.created_at).toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '15 Sep 2024';

    const result: ParentProfileData = {
      id: data?.id || parentId || '',
      name: data?.name || '',
      email: data?.email || '',
      phone: data?.phone || '',
      address: data?.address || '',
      joinedDate: formattedDate,
      role: 'Primary Guardian',
      bus: data?.bus || '',
    };

    setCache(cacheKey, result);
    writePersistentCache(cacheKey, result).catch(() => {});
    return result;
  } catch (err) {
    console.error('Error fetching parent profile:', err);
    return {
      id: parentId || '',
      name: '',
      email: '',
      phone: '',
      address: '',
      joinedDate: '',
      role: 'Primary Guardian',
      bus: '',
    };
  }
};

/**
 * Synchronous getter: Returns in-memory cached driver details immediately if present.
 */
export const getCachedAssignedDriverDetails = (
  parentId?: string
): AssignedDriverDetails | null => {
  const key = `driver_details_parent_${parentId || 'anon'}`;
  return getCache<AssignedDriverDetails>(key, 300_000);
};

/**
 * Fetches the exact assigned driver and vehicle details for a logged-in parent
 * by querying students, parents, drivers, and vehicles tables.
 * Cached for 5 minutes in memory and 30 minutes in AsyncStorage (this is the heaviest query).
 */
export const getAssignedDriverDetailsForParent = async (
  parentId?: string,
  parentName?: string,
  schoolId?: string,
  fallbackBus?: string
): Promise<AssignedDriverDetails> => {
  const key = `driver_details_parent_${parentId || 'anon'}`;
  const MEM_TTL = 300_000;       // 5 minutes
  const PERSIST_TTL = 1_800_000; // 30 minutes

  // Memory hit
  const mem = getCache<AssignedDriverDetails>(key, MEM_TTL);
  if (mem) return mem;

  // AsyncStorage warm-start hit
  const persisted = await readPersistentCache<AssignedDriverDetails>(key, PERSIST_TTL);
  if (persisted) {
    setCache(key, persisted);
    _fetchFreshDriverDetails(parentId, parentName, schoolId, fallbackBus, key).catch(() => {});
    return persisted;
  }

  return _fetchFreshDriverDetails(parentId, parentName, schoolId, fallbackBus, key);
};

const _fetchFreshDriverDetails = async (
  parentId?: string,
  parentName?: string,
  schoolId?: string,
  fallbackBus?: string,
  key?: string
): Promise<AssignedDriverDetails> => {
  const cacheKey = key || `driver_details_parent_${parentId || 'anon'}`;
  try {
    let resolvedDriverName = '';
    let resolvedVehicleName = fallbackBus || '';
    let route = '';

    // Step 1: Query students table for this parent's enrolled child
    if (parentId || parentName) {
      let studentQuery = supabase.from('students').select('*');
      if (schoolId) {
        studentQuery = studentQuery.eq('school_id', schoolId);
      }
      if (parentId && parentName) {
        studentQuery = studentQuery.or(`parent_id.eq.${parentId},parent_name.ilike.%${parentName}%`);
      } else if (parentId) {
        studentQuery = studentQuery.eq('parent_id', parentId);
      } else if (parentName) {
        studentQuery = studentQuery.ilike('parent_name', `%${parentName}%`);
      }

      const { data: students } = await studentQuery;
      if (students && students.length > 0) {
        const student = students[0];
        if (student.driver) resolvedDriverName = student.driver;
        if (student.vehicle) resolvedVehicleName = student.vehicle;
        if (student.route) route = student.route;
      }
    }

    // Step 2: If vehicle or driver still unknown, query parents table
    if ((!resolvedVehicleName || !resolvedDriverName) && parentId) {
      const { data: parent } = await supabase
        .from('parents')
        .select('*')
        .eq('id', parentId)
        .maybeSingle();

      if (parent) {
        if (!resolvedVehicleName && parent.bus) {
          resolvedVehicleName = parent.bus;
        }
        if (!resolvedDriverName && parent.route && parent.route.includes('Driver:')) {
          resolvedDriverName = parent.route.replace('Driver:', '').trim();
        }
      }
    }

    // Step 3: Lookup driver record
    let driverData: any = null;
    if (resolvedDriverName) {
      let dQuery = supabase.from('drivers').select('*').ilike('name', resolvedDriverName);
      if (schoolId) dQuery = dQuery.eq('school_id', schoolId);
      const { data } = await dQuery.maybeSingle();
      driverData = data;
    }
    // If not found by name, try lookup by assigned vehicle
    if (!driverData && resolvedVehicleName) {
      let dQuery = supabase.from('drivers').select('*').ilike('vehicle', resolvedVehicleName);
      if (schoolId) dQuery = dQuery.eq('school_id', schoolId);
      const { data } = await dQuery.maybeSingle();
      driverData = data;
    }

    // If driver record has vehicle, prefer that vehicle name
    if (!resolvedVehicleName && driverData?.vehicle) {
      resolvedVehicleName = driverData.vehicle;
    }

    // Step 4: Lookup vehicle record for registration plate & model
    let vehicleData: any = null;
    const targetVehicle = resolvedVehicleName || driverData?.vehicle;
    if (targetVehicle) {
      let vQuery = supabase.from('vehicles').select('*').ilike('name', targetVehicle);
      if (schoolId) vQuery = vQuery.eq('school_id', schoolId);
      const { data } = await vQuery.maybeSingle();
      vehicleData = data;
    }

    // If driver was still not found, check if vehicle has driver_name
    if (!driverData && vehicleData?.driver_name) {
      let dQuery = supabase.from('drivers').select('*').ilike('name', vehicleData.driver_name);
      if (schoolId) dQuery = dQuery.eq('school_id', schoolId);
      const { data } = await dQuery.maybeSingle();
      driverData = data;
    }

    const result: AssignedDriverDetails = {
      driverName: driverData?.name || resolvedDriverName || 'Assigned Driver',
      driverUserId: driverData?.id || undefined,
      phone: driverData?.phone || 'N/A',
      vehicleName: vehicleData?.name || targetVehicle || 'Assigned Van',
      plateNumber: vehicleData?.reg_no || 'N/A',
      licenseNumber: driverData?.license ? `DL-${driverData.license}` : 'N/A',
      route: route || driverData?.route || vehicleData?.route || 'Assigned Route',
      photoUrl: driverData?.photo_url || driverData?.profile_image || undefined,
    };

    setCache(cacheKey, result);
    writePersistentCache(cacheKey, result).catch(() => {});
    return result;
  } catch (err) {
    console.error('Error fetching assigned driver details for parent:', err);
    return {
      driverName: 'Assigned Driver',
      phone: 'N/A',
      vehicleName: fallbackBus || 'Assigned Van',
      plateNumber: 'N/A',
      licenseNumber: 'N/A',
      route: 'Assigned Route',
    };
  }
};

/**
 * Fetches assigned driver details by driver and/or vehicle name.
 */
export const getAssignedDriverDetails = async (
  driverName?: string,
  vehicleName?: string
): Promise<AssignedDriverDetails> => {
  try {
    let dRes: any = { data: null };
    let vRes: any = { data: null };

    if (driverName) {
      dRes = await supabase.from('drivers').select('*').ilike('name', driverName).maybeSingle();
    }
    if (vehicleName) {
      vRes = await supabase.from('vehicles').select('*').ilike('name', vehicleName).maybeSingle();
    }
    if (!dRes.data && vRes.data?.driver_name) {
      dRes = await supabase.from('drivers').select('*').ilike('name', vRes.data.driver_name).maybeSingle();
    }

    return {
      driverName: dRes.data?.name || driverName || 'Assigned Driver',
      driverUserId: dRes.data?.id || undefined,
      phone: dRes.data?.phone || 'N/A',
      vehicleName: vRes.data?.name || vehicleName || 'Assigned Van',
      plateNumber: vRes.data?.reg_no || 'N/A',
      licenseNumber: dRes.data?.license ? `DL-${dRes.data.license}` : 'N/A',
      route: dRes.data?.route || vRes.data?.route || 'Assigned Route',
    };
  } catch {
    return {
      driverName: driverName || 'Assigned Driver',
      phone: 'N/A',
      vehicleName: vehicleName || 'Assigned Van',
      plateNumber: 'N/A',
      licenseNumber: 'N/A',
      route: 'Assigned Route',
    };
  }
};

/**
 * Subscribes to real-time student updates (e.g. driver marks "Picked up" or "Dropped off")
 */
export const subscribeToStudentStatusChanges = (
  schoolId: string | undefined,
  onUpdate: (updatedStudent: any) => void
) => {
  const uniqueChannelId = `ss_${schoolId ? schoolId.slice(0, 8) : 'all'}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const channel = supabase
    .channel(uniqueChannelId)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'students',
      },
      (payload) => {
        if (!schoolId || payload.new.school_id === schoolId) {
          onUpdate(payload.new);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};

/**
 * Fetches the current live vehicle location record from Supabase for a vehicle.
 */
export const getLiveVehicleLocation = async (vehicleName: string) => {
  try {
    const { data, error } = await supabase
      .from('vehicle_locations')
      .select('*')
      .eq('vehicle_name', vehicleName)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return {
      latitude: Number(data.latitude),
      longitude: Number(data.longitude),
      speedKmh: Number(data.speed_kmh || 0),
      isActive: Boolean(data.is_active),
      updatedAt: data.updated_at,
    };
  } catch (err) {
    console.warn('getLiveVehicleLocation exception:', err);
    return null;
  }
};

/**
 * Checks if a vehicle currently has an active running trip today.
 */
export const isVehicleTripRunning = async (vehicleName: string): Promise<boolean> => {
  try {
    if (!vehicleName) return false;
    const cleanName = vehicleName.split(' (')[0].trim();

    // 1. Check trips table for active running trip
    const { data: tripData, error: tripErr } = await supabase
      .from('trips')
      .select('id, overall_status, vehicle_name')
      .ilike('vehicle_name', cleanName)
      .in('overall_status', ['pickup_active', 'dropoff_active'])
      .limit(1);

    if (!tripErr && tripData && tripData.length > 0) {
      return true;
    }

    // 2. Also check vehicle_locations table (where active drivers broadcast live GPS)
    const { data: locData, error: locErr } = await supabase
      .from('vehicle_locations')
      .select('id, is_active, updated_at')
      .ilike('vehicle_name', cleanName)
      .limit(1);

    if (!locErr && locData && locData.length > 0) {
      if (locData[0].is_active !== false) {
        return true;
      }
    }

    return false;
  } catch (err) {
    console.warn('isVehicleTripRunning error:', err);
    return false;
  }
};

/**
 * Subscribes to driver live location updates for the assigned vehicle
 */
export const subscribeToLiveVehicleLocation = (
  vehicleName: string,
  onLocationUpdate: (location: { latitude: number; longitude: number; speedKmh: number } | null) => void
) => {
  const cleanVehicleName = vehicleName ? vehicleName.replace(/[^a-zA-Z0-9_-]/g, '_') : 'default';
  const uniqueChannelId = `vl_${cleanVehicleName}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const channel = supabase
    .channel(uniqueChannelId)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'vehicle_locations',
        filter: `vehicle_name=eq.${vehicleName}`,
      },
      (payload) => {
        if (payload.eventType === 'DELETE') {
          onLocationUpdate(null);
          return;
        }

        const item = payload.new as any;
        if (item && item.is_active !== false && item.latitude && item.longitude) {
          onLocationUpdate({
            latitude: Number(item.latitude),
            longitude: Number(item.longitude),
            speedKmh: Number(item.speed_kmh || 0),
          });
        } else {
          onLocationUpdate(null);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
