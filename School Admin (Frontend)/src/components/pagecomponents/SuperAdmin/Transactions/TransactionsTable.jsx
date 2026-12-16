import { useState } from 'react';
import { MdSearch, MdImage, MdClose, MdCheckCircle, MdPending, MdCancel } from 'react-icons/md';
import { formatPlanPrice } from '../../../../data/pricingPlans';

const StatusBadge = ({ status }) => {
  const map = {
    verified: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-100', icon: <MdCheckCircle size={11} />, label: 'Verified' },
    pending: { cls: 'bg-amber-50 text-amber-700 border-amber-100', icon: <MdPending size={11} />, label: 'Pending' },
    rejected: { cls: 'bg-rose-50 text-rose-700 border-rose-100', icon: <MdCancel size={11} />, label: 'Rejected' },
  };
  const s = map[status] || { cls: 'bg-slate-100 text-slate-500', icon: null, label: status };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${s.cls}`}>
      {s.icon}
      {s.label}
    </span>
  );
};

const ScreenshotModal = ({ url, name, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    onClick={onClose}
  >
    <div
      className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <div>
          <p className="text-sm font-bold text-slate-800">Transaction Receipt</p>
          <p className="text-[11px] text-slate-400">{name || 'Receipt'}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
        >
          <MdClose size={16} />
        </button>
      </div>
      <div className="p-4 bg-slate-50">
        {url ? (
          <img
            src={url}
            alt="Transaction receipt"
            className="w-full rounded-xl border border-slate-200 object-contain max-h-[60vh]"
          />
        ) : (
          <p className="py-10 text-center text-xs text-slate-400">
            No screenshot was attached to this transaction.
          </p>
        )}
      </div>
    </div>
  </div>
);

const SkeletonRow = () => (
  <tr>
    {Array.from({ length: 9 }).map((_, i) => (
      <td key={i} className="px-4 py-4">
        <div className="h-3 bg-slate-200 rounded animate-pulse" />
      </td>
    ))}
  </tr>
);

const TransactionsTable = ({ transactions = [], loading = false }) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [previewItem, setPreviewItem] = useState(null);

  const filtered = transactions.filter((t) => {
    const q = search.toLowerCase();
    const matchSearch =
      (t.schoolName || '').toLowerCase().includes(q) ||
      (t.id || '').toLowerCase().includes(q) ||
      (t.reference || '').toLowerCase().includes(q);
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const verifiedTotal = filtered
    .filter((t) => t.status === 'verified')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'verified', label: 'Verified' },
    { key: 'pending', label: 'Pending' },
    { key: 'rejected', label: 'Rejected' },
  ];

  return (
    <>
      {previewItem && (
        <ScreenshotModal
          url={previewItem.screenshotUrl}
          name={previewItem.screenshotName}
          onClose={() => setPreviewItem(null)}
        />
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="relative max-w-xs flex-1 min-w-[180px]">
            <MdSearch
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search school, ID or reference..."
              className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400 transition-all"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilterStatus(f.key)}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  filterStatus === f.key
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <span className="ml-auto text-[11px] font-semibold text-slate-400">
            {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['Txn ID', 'School Name', 'Plan', 'Amount', 'Date', 'Method', 'Reference', 'Receipt', 'Status'].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap"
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
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-400 text-xs">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((txn) => (
                  <tr key={txn.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500">
                      {txn.id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800">{txn.schoolName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-100 font-semibold text-[10px] capitalize">
                        {txn.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">
                      {formatPlanPrice(txn.amount, txn.currency)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">{txn.date}</td>
                    <td className="px-4 py-3.5 text-slate-600">{txn.paymentMethod}</td>
                    <td className="px-4 py-3.5 text-slate-600 max-w-[160px] truncate" title={txn.reference}>
                      {txn.reference}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(txn)}
                        disabled={!txn.screenshotUrl}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-violet-50 hover:text-violet-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <MdImage size={13} />
                        View
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={txn.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Summary footer */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Showing {filtered.length} of {transactions.length} transactions
          </span>
          <span className="text-xs font-bold text-emerald-700">
            Verified Total: {formatPlanPrice(verifiedTotal)}
          </span>
        </div>
      </div>
    </>
  );
};

export default TransactionsTable;
