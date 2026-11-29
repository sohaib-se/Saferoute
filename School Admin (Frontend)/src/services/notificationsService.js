import { supabase } from '../lib/supabaseClient';
import { getCurrentSchoolId } from '../lib/session';
import { fetchWithCache, invalidateCache } from './cacheEngine';

const isValidUUID = (val) =>
  Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

const NOTIFS_CACHE_KEY = 'admin_notifications';
const UNREAD_COUNT_CACHE_KEY = 'admin_notifications_unread_count';
const TTL_NOTIFS = 30 * 1000; // 30 seconds (realtime pushes live notifications)

export const clearNotificationsCache = () => {
  invalidateCache(NOTIFS_CACHE_KEY);
  invalidateCache(UNREAD_COUNT_CACHE_KEY);
};

export const getAdminNotifications = async (forceRefresh = false) => {
  return fetchWithCache(
    NOTIFS_CACHE_KEY,
    async () => {
      const schoolId = getCurrentSchoolId();
      const validSchoolId = isValidUUID(schoolId) ? schoolId : null;

      let query = supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (validSchoolId) {
        query = query.or(`school_id.eq.${validSchoolId},school_id.is.null`);
      }

      query = query.or(
        `recipient_type.eq.admin,recipient_type.eq.all,and(recipient_type.eq.parent,student_id.is.null),and(recipient_type.eq.driver,student_id.is.null)`
      );

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    { memoryTtl: TTL_NOTIFS, persist: false, forceRefresh }
  );
};

export const getUnreadNotificationCount = async (forceRefresh = false) => {
  return fetchWithCache(
    UNREAD_COUNT_CACHE_KEY,
    async () => {
      const schoolId = getCurrentSchoolId();
      let query = supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false)
        .in('recipient_type', ['admin', 'all']);

      if (isValidUUID(schoolId)) {
        query = query.or(`school_id.eq.${schoolId},school_id.is.null`);
      }

      const { count, error } = await query;
      if (error) return 0;
      return typeof count === 'number' ? count : 0;
    },
    { memoryTtl: TTL_NOTIFS, persist: false, forceRefresh }
  );
};

export const markNotificationsAsRead = async (notificationIds) => {
  if (!notificationIds || notificationIds.length === 0) return;
  try {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .in('id', notificationIds);
    clearNotificationsCache();
  } catch (err) {
    console.warn('Could not mark notifications as read:', err);
  }
};
