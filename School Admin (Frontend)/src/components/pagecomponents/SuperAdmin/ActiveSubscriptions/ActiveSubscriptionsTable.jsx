import { useState } from 'react';
import { MdSearch, MdVerified, MdWarning } from 'react-icons/md';
import { formatPlanPrice } from '../../../../data/pricingPlans';

const planLabel = { yearly: 'Yearly', monthly: 'Monthly' };

const StatusBadge = ({ status }) => {
  if (status === 'active')
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
        <MdVerified size={11} /> Active
      </span>
    );
  if (status === 'expiring_soon')
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100">
        <MdWarning size={11} /> Expiring Soon
      </span>
    );
  return (
    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 capitalize">
      {status}
    </span>
  );
};

const SkeletonRow = () => (
  <tr>
    {Array.from({ length: 6 }).map((_, i) => (
      <td key={i} className="px-5 py-4">
        <div className="h-3 bg-slate-200 rounded animate-pulse" />
      </td>
    ))}
  </tr>
);

const ActiveSubscriptionsTable = ({ subscriptions = [], loading = false }) => {
  const [search, setSearch] = useState('');

  const filtered = subscriptions.filter((s) =>
    (s.schoolName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Toolbar */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <MdSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search school..."
            className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400 transition-all"
          />
        </div>
        <span className="ml-auto text-[11px] font-semibold text-slate-400">
          {filtered.length} subscription{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {['School Name', 'Plan', 'Amount', 'Start Date', 'Expiry Date', 'Status'].map((h) => (
                <th
                  key={h}
                  className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <>
                <SkeletonRow />
                <SkeletonRow />
              </>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-slate-400 text-xs">
                  No active subscriptions yet. Approve a subscription request to create one.
                </td>
              </tr>
            ) : (
              filtered.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-800">{sub.schoolName}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{sub.id.slice(0, 8)}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-100 font-semibold text-[10px]">
                      {planLabel[sub.billingCycle] || sub.billingCycle || '—'} ·{' '}
                      <span className="capitalize">{sub.plan}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">
                    {formatPlanPrice(sub.amount, sub.currency)}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{sub.startDate}</td>
                  <td className="px-5 py-3.5 text-slate-600">{sub.expiryDate}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={sub.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActiveSubscriptionsTable;
