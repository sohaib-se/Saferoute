import { MdPersonAdd, MdPendingActions, MdCheckCircle, MdCancel, MdSchool } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

const iconMap = {
  registration: MdPersonAdd,
  request: MdPendingActions,
  approved: MdCheckCircle,
  declined: MdCancel,
  default: MdSchool,
};

const colorMap = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-600' },
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600' },
  rose: { bg: 'bg-rose-50', text: 'text-rose-600' },
};

const SkeletonRow = () => (
  <div className="flex items-start gap-3 px-5 py-3.5 animate-pulse">
    <div className="w-8 h-8 rounded-xl bg-slate-200" />
    <div className="flex-1 space-y-1.5">
      <div className="h-2.5 w-3/4 bg-slate-200 rounded" />
      <div className="h-2 w-1/2 bg-slate-100 rounded" />
    </div>
  </div>
);

const SARecentActivity = ({ activities = [], loading = false }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
        <button
          type="button"
          onClick={() => navigate('/admin/subscriptions/requests')}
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
        ) : activities.length === 0 ? (
          <div className="px-5 py-10 text-center text-xs text-slate-400">
            No recent subscription activity yet.
          </div>
        ) : (
          activities.map((item) => {
            const Icon = iconMap[item.type] || iconMap.default;
            const c = colorMap[item.color] || colorMap.blue;

            return (
              <div key={item.id} className="flex items-start gap-3 px-5 py-3.5">
                <div
                  className={`w-8 h-8 rounded-xl ${c.bg} ${c.text} flex items-center justify-center shrink-0 mt-0.5`}
                >
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 leading-snug">{item.message}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{item.detail}</p>
                </div>
                <span className="text-[11px] text-slate-400 font-medium shrink-0 mt-0.5 max-w-[120px] truncate">
                  {item.time}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SARecentActivity;
