/**
 * Helper utilities for managing the active School Admin session.
 */

export const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error('Failed to parse user from localStorage:', err);
    return null;
  }
};

export const getCurrentSchoolId = () => {
  const user = getCurrentUser();
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  for (const candidate of [user?.school_id, user?.schoolId, user?.id]) {
    if (candidate && uuidRegex.test(candidate)) {
      return candidate;
    }
  }
  return 'ff90c0a6-9775-4fe4-a816-c065e85d2e24';
};
