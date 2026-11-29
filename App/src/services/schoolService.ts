import { supabase } from '../lib/supabase';
import { getCache, setCache } from '../lib/dataCache';
import { readPersistentCache, writePersistentCache } from '../lib/persistentCache';

export interface SchoolContactInfo {
  adminName: string;
  phone: string;
  email: string;
  hours: string;
}

export const DEFAULT_SCHOOL_CONTACT: SchoolContactInfo = {
  adminName: 'School Transport Administration',
  phone: '+92 51 111-222-33',
  email: 'transport@school.edu.pk',
  hours: '07:30 AM - 04:30 PM (Mon - Fri)',
};

const CACHE_TTL_MEM = 3_600_000; // 1 hour memory cache
const CACHE_TTL_PERSIST = 86_400_000; // 24 hours persistent cache

/**
 * Synchronous getter: Returns in-memory cached school contact immediately,
 * preventing layout shift and unnecessary state resets.
 */
export const getCachedSchoolContactInfo = (schoolId?: string): SchoolContactInfo => {
  if (!schoolId) return DEFAULT_SCHOOL_CONTACT;
  const key = `school_contact_${schoolId}`;
  const mem = getCache<SchoolContactInfo>(key, CACHE_TTL_MEM);
  return mem || DEFAULT_SCHOOL_CONTACT;
};

/**
 * Fetches school administrative contact details from Supabase `schools` table.
 * Uses persistent cache + memory cache to eliminate redundant network queries.
 */
export const getSchoolContactInfo = async (
  schoolId?: string
): Promise<SchoolContactInfo> => {
  if (!schoolId) return DEFAULT_SCHOOL_CONTACT;

  const key = `school_contact_${schoolId}`;

  // 1. Memory hit (0ms latency)
  const mem = getCache<SchoolContactInfo>(key, CACHE_TTL_MEM);
  if (mem) return mem;

  // 2. Persistent storage hit
  const persisted = await readPersistentCache<SchoolContactInfo>(key, CACHE_TTL_PERSIST);
  if (persisted) {
    setCache(key, persisted);
    return persisted;
  }

  // 3. Database query
  try {
    const { data, error } = await supabase
      .from('schools')
      .select('name, phone, email, office_hours')
      .eq('id', schoolId)
      .maybeSingle();

    if (error || !data) {
      setCache(key, DEFAULT_SCHOOL_CONTACT);
      return DEFAULT_SCHOOL_CONTACT;
    }

    const result: SchoolContactInfo = {
      adminName: data.name || DEFAULT_SCHOOL_CONTACT.adminName,
      phone: data.phone || DEFAULT_SCHOOL_CONTACT.phone,
      email: data.email || DEFAULT_SCHOOL_CONTACT.email,
      hours: data.office_hours || DEFAULT_SCHOOL_CONTACT.hours,
    };

    setCache(key, result);
    writePersistentCache(key, result).catch(() => {});
    return result;
  } catch (err) {
    console.warn('getSchoolContactInfo error:', err);
    return DEFAULT_SCHOOL_CONTACT;
  }
};
