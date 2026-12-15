import { useNavigate } from 'react-router-dom';
import { MdSchool, MdArrowForward, MdPending } from 'react-icons/md';

const accountTypeBadge = {
  subscribed: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  free_trial: 'bg-blue-50 text-blue-700 border-blue-100',
};

const accountTypeLabel = {
  subscribed: 'Subscribed',
  free_trial: 'Free Trial',
};

const SkeletonRow = () => (
  <div className="flex items-center gap-3 px-5 py-3.5 animate-pulse">
    <div className="w-8 h-8 rounded-xl bg-slate-200" />
    <div className="flex-1 space-y-1.5">
      <div className="h-2.5 w-2/3 bg-slate-200 rounded" />
      <div className="h-2 w-1/3 bg-slate-100 rounded" />
    </div>
    <div className="h-4 w-16 bg-slate-100 rounded-full" />
  </div>
);

const SASchoolsOverview = ({ accounts = [], loading = false }) => {
  const navigate = useNavigate();
  const schools = accounts.slice(0, 5);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Registered Schools</h3>
        <button
          type="button"
          onClick={() => navigate('/admin/accounts')}
          className="text-[11px] font-semibold text-violet-600 hover:text-violet-700 transition-colors cursor-pointer"
        >
          View all →
        </button>
      </div>

      <div className="divide-y divide-slate-50 flex-1">
        {loading ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : schools.length === 0 ? (
          <div className="px-5 py-10 text-center text-xs text-slate-400">
            No registered schools found yet.
          </div>
        ) : (
          schools.map((school) => (
            <div key={school.id} className="flex items-center gap-3 px-5 py-3.5">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                <MdSchool size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{school.schoolName}</p>
                <p className="text-[11px] text-slate-400 truncate">
                  {school.city || '—'} · {school.email || ''}
                </p>
              </div>
              {school.pendingRequest && (
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 shrink-0"
                  title="Has a pending subscription request"
                >
                  <MdPending size={11} /> Pending
                </span>
              )}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                  accountTypeBadge[school.accountType] || accountTypeBadge.free_trial
                }`}
              >
                {accountTypeLabel[school.accountType] || 'Free Trial'}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="px-5 py-3 border-t border-slate-50">
        <button
          type="button"
          onClick={() => navigate('/admin/accounts')}
          className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-violet-600 transition-colors cursor-pointer"
        >
          <span>See all {accounts.length} schools</span>
          <MdArrowForward size={12} />
        </button>
      </div>
    </div>
  );
};

export default SASchoolsOverview;
