import { useNavigate } from 'react-router-dom';
import { MdShield, MdLogout } from 'react-icons/md';
import { superAdminLogout, SUPER_ADMIN_CREDENTIALS } from '../../../data/superadminDummyData';

const SuperAdminHeader = ({ pageTitle = 'Dashboard' }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    superAdminLogout();
    navigate('/admin', { replace: true });
  };

  return (
    <header className="bg-white border-b border-slate-200/80 px-8 py-3.5 flex items-center justify-between sticky top-0 z-30 font-sans shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      {/* Left — page title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-100">
          <MdShield size={13} className="text-violet-500" />
          <span className="text-[11px] font-semibold text-violet-700">Super Admin Portal</span>
        </div>
        <span className="text-slate-300 text-sm">/</span>
        <h1 className="text-sm font-bold text-slate-800 tracking-tight">{pageTitle}</h1>
      </div>

      {/* Right — admin identity + sign out */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            SA
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-slate-800 leading-tight">
              {SUPER_ADMIN_CREDENTIALS.name}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight">Management</p>
          </div>
        </div>

        <div className="h-5 w-px bg-slate-200" />

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
        >
          <MdLogout size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default SuperAdminHeader;
