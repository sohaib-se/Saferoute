import safeRouteLogo from '../../../../assets/logo.png';
import { MdShield } from 'react-icons/md';

const SuperAdminLoginHeader = () => {
  return (
    <div className="flex flex-col items-center mb-6 text-center">
      {/* Logo */}
      <div className="w-16 h-16 rounded-2xl bg-[#0F172A] border border-slate-700/60 flex items-center justify-center shadow-lg mb-3.5 p-2 overflow-hidden">
        <img src={safeRouteLogo} alt="SafeRoute Logo" className="w-full h-full object-contain" />
      </div>

      <div className="flex items-center gap-1.5 mb-3">
        <span className="text-base font-bold text-slate-900 tracking-tight">SafeRoute</span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-violet-600 border border-violet-100">
          Super Admin
        </span>
      </div>

      {/* Restricted access badge */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 mb-3">
        <MdShield size={13} className="text-amber-500 shrink-0" />
        <span className="text-[11px] font-semibold text-amber-700">Restricted Access</span>
      </div>

      <h1 className="text-xl font-bold text-slate-900 tracking-tight">Management Portal</h1>
      <p className="text-xs text-slate-500 mt-1">
        Sign in to manage school accounts &amp; subscriptions
      </p>
    </div>
  );
};

export default SuperAdminLoginHeader;
