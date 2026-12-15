// ─────────────────────────────────────────────
// Super Admin — credentials & auth helpers.
// (Subscription/school data now comes from Supabase
//  via src/services/subscriptionService.js)
// ─────────────────────────────────────────────

export const SUPER_ADMIN_CREDENTIALS = {
  email: 'superadmin@saferoute.com',
  password: 'superadmin123',
  name: 'Super Admin',
};

export const isSuperAdminLoggedIn = () =>
  localStorage.getItem('isSuperAdminLoggedIn') === 'true';

export const superAdminLogin = () =>
  localStorage.setItem('isSuperAdminLoggedIn', 'true');

export const superAdminLogout = () =>
  localStorage.removeItem('isSuperAdminLoggedIn');
