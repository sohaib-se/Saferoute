import { useNavigate, useLocation } from 'react-router-dom';
import {
  MdDashboard,
  MdVerified,
  MdPendingActions,
  MdSchool,
  MdReceipt,
  MdLogout,
  MdShield,
} from 'react-icons/md';
import safeRouteLogo from '../../../assets/logo.png';
import { superAdminLogout } from '../../../data/superadminDummyData';
import { DUMMY_SUBSCRIPTION_REQUESTS } from '../../../data/superadminDummyData';

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    icon: MdDashboard,
    path: '/admin/dashboard',
  },
  {
    label: 'Active Subscriptions',
    icon: MdVerified,
    path: '/admin/subscriptions/active',
  },
  {
    label: 'Subscription Requests',
    icon: MdPendingActions,
    path: '/admin/subscriptions/requests',
    badgeKey: 'pendingRequests',
  },
  {
    label: 'Registered Accounts',
    icon: MdSchool,
    path: '/admin/accounts',
  },
  {
    label: 'Transactions',
    icon: MdReceipt,
    path: '/admin/transactions',
  },
];

const SuperAdminSidebar = ({ pendingCount }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    superAdminLogout();
    navigate('/admin', { replace: true });
  };

  const pending =
    pendingCount ?? DUMMY_SUBSCRIPTION_REQUESTS.filter((r) => r.status === 'pending').length;

  return (
    <aside className="w-[240px] flex-shrink-0 flex flex-col justify-between h-screen sticky top-0 z-40 select-none bg-[#0F172A] font-sans">
      {/* Brand header */}
      <div className="flex flex-col flex-1 min-h-0">
        <div className="px-5 pt-6 pb-5 flex items-center gap-3 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 p-1 overflow-hidden">
            <img src={safeRouteLogo} alt="SafeRoute" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white tracking-tight leading-snug">SafeRoute</h1>
            <p className="text-[11px] font-medium text-slate-400 truncate">Super Admin Panel</p>
          </div>
        </div>

        {/* Restricted badge */}
        <div className="mx-4 mt-4 mb-2 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/10 border border-violet-500/20">
          <MdShield size={13} className="text-violet-400 shrink-0" />
          <span className="text-[11px] font-semibold text-violet-300">Management Access</span>
        </div>

        {/* Nav */}
        <nav className="px-3 pt-2 pb-2 space-y-0.5 flex-1 overflow-y-auto">
          {NAV_ITEMS.map(({ label, icon: Icon, path, badgeKey }) => {
            const active = location.pathname === path || location.pathname.startsWith(path + '/');
            const badge = badgeKey === 'pendingRequests' && pending > 0 ? pending : null;

            return (
              <button
                key={path}
                type="button"
                onClick={() => navigate(path)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer
                  ${
                    active
                      ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    size={17}
                    className={`shrink-0 ${active ? 'text-white' : 'text-slate-500'}`}
                  />
                  <span className="truncate">{label}</span>
                </div>
                {badge && (
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / Sign out */}
      <div className="p-3 border-t border-white/5">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition-all cursor-pointer"
        >
          <MdLogout size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default SuperAdminSidebar;
