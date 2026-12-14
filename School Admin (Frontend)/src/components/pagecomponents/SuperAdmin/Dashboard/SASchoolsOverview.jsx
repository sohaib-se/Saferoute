import { useNavigate } from 'react-router-dom';
import { MdSchool, MdArrowForward } from 'react-icons/md';
import { DUMMY_REGISTERED_ACCOUNTS } from '../../../../data/superadminDummyData';

const accountTypeBadge = {
  subscribed: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  free_trial: 'bg-blue-50 text-blue-700 border-blue-100',
};

const accountTypeLabel = {
  subscribed: 'Subscribed',
  free_trial: 'Free Trial',
};

const SASchoolsOverview = () => {
  const navigate = useNavigate();
  const schools = DUMMY_REGISTERED_ACCOUNTS.slice(0, 5);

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
        {schools.map((school) => (
          <div key={school.id} className="flex items-center gap-3 px-5 py-3.5">
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
              <MdSchool size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">{school.schoolName}</p>
              <p className="text-[11px] text-slate-400">{school.city} · {school.studentCount} students</p>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${accountTypeBadge[school.accountType]}`}
            >
              {accountTypeLabel[school.accountType]}
            </span>
          </div>
        ))}
      </div>

      <div className="px-5 py-3 border-t border-slate-50">
        <button
          type="button"
          onClick={() => navigate('/admin/accounts')}
          className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-violet-600 transition-colors cursor-pointer"
        >
          <span>See all {DUMMY_REGISTERED_ACCOUNTS.length} schools</span>
          <MdArrowForward size={12} />
        </button>
      </div>
    </div>
  );
};

export default SASchoolsOverview;
