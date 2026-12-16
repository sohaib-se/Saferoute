import { MdSchool, MdVerified, MdPendingActions, MdReceipt } from 'react-icons/md';
import { formatPlanPrice } from '../../../../data/pricingPlans';

const StatCard = ({ icon: Icon, label, value, sub, color }) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50',
      icon: 'text-blue-600',
      border: 'border-blue-100',
      badge: 'bg-blue-100 text-blue-700',
    },
    violet: {
      bg: 'bg-violet-50',
      icon: 'text-violet-600',
      border: 'border-violet-100',
      badge: 'bg-violet-100 text-violet-700',
    },
    amber: {
      bg: 'bg-amber-50',
      icon: 'text-amber-600',
      border: 'border-amber-100',
      badge: 'bg-amber-100 text-amber-700',
    },
    emerald: {
      bg: 'bg-emerald-50',
      icon: 'text-emerald-600',
      border: 'border-emerald-100',
      badge: 'bg-emerald-100 text-emerald-700',
    },
  };

  const c = colorMap[color] || colorMap.blue;

  return (
    <div className={`bg-white rounded-2xl border ${c.border} p-5 shadow-xs flex items-start gap-4`}>
      <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center shrink-0`}>
        <Icon size={22} className={c.icon} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-500 mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-slate-900 leading-none mb-1">{value}</p>
        {sub && <p className="text-[11px] text-slate-400 font-medium truncate">{sub}</p>}
      </div>
    </div>
  );
};

const SADashboardStatCards = ({ stats }) => {
  const cards = [
    {
      icon: MdSchool,
      label: 'Registered Schools',
      value: stats.totalSchools,
      sub: 'Total accounts on platform',
      color: 'blue',
    },
    {
      icon: MdVerified,
      label: 'Active Subscriptions',
      value: stats.activeSubscriptions,
      sub: 'Currently active plans',
      color: 'emerald',
    },
    {
      icon: MdPendingActions,
      label: 'Pending Requests',
      value: stats.pendingRequests,
      sub: 'Awaiting manual verification',
      color: 'amber',
    },
    {
      icon: MdReceipt,
      label: 'Total Transactions',
      value: stats.totalTransactions,
      sub: `${formatPlanPrice(stats.verifiedAmount)} verified`,
      color: 'violet',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
};

export default SADashboardStatCards;
