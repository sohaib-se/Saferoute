import { useState } from 'react';
import { MdSearch, MdImage, MdClose, MdCheckCircle, MdCancel, MdPending } from 'react-icons/md';
import { formatPlanPrice } from '../../../../data/pricingPlans';

const StatusBadge = ({ status }) => {
  const map = {
    pending: 'bg-amber-50 text-amber-700 border-amber-100',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    declined: 'bg-rose-50 text-rose-700 border-rose-100',
  };
  const icons = {
    pending: <MdPending size={11} />,
    approved: <MdCheckCircle size={11} />,
    declined: <MdCancel size={11} />,
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${map[status] || 'bg-slate-100 text-slate-500'}`}
    >
      {icons[status]}
      {status.charAt(0).toUpperCase() + status.slice(1)}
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
          <p className="text-sm font-bold text-slate-800">Payment Screenshot</p>
          <p className="text-[11px] text-slate-400">{name || 'Screenshot'}</p>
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
            alt="Payment screenshot"
            className="w-full rounded-xl border border-slate-200 object-contain max-h-[60vh]"
          />
        ) : (
          <p className="py-10 text-center text-xs text-slate-400">
            No screenshot was attached to this request.
          </p>
        )}
      </div>
    </div>
  </div>
);

const SkeletonRow = ({ cols = 7 }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-5 py-4">
        <div className="h-3 bg-slate-200 rounded animate-pulse" />
      </td>
    ))}
  </tr>
);

const SubscriptionRequestsTable = ({ requests = [], loading = false, updatingId = null, onUpdateRequest }) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [previewItem, setPreviewItem] = useState(null);

  const filtered = requests.filter((r) => {
    const matchSearch = (r.schoolName || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'declined', label: 'Declined' },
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
              placeholder="Search school..."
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
            {filtered.length} request{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['School', 'Plan', 'Amount', 'Submitted', 'Screenshot', 'Status', 'Actions'].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <>
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                </>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400 text-xs">
                    No requests found.
                  </td>
                </tr>
              ) : (
                filtered.map((req) => {
                  const busy = updatingId === req.id;
                  return (
                    <tr key={req.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-800">{req.schoolName}</p>
                        <p className="text-[11px] text-slate-400">{req.email || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-100 font-semibold text-[10px] capitalize">
                          {req.plan}
                          <span className="ml-1 text-violet-400">({req.billingCycle})</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        {formatPlanPrice(req.amount, req.currency)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{req.submittedOn}</td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(req)}
                          disabled={!req.screenshotUrl}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-violet-50 hover:text-violet-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-600 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          <MdImage size={13} />
                          View
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        {req.status === 'pending' ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => onUpdateRequest(req.id, 'approved')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              {busy ? '...' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => onUpdateRequest(req.id, 'declined')}
                              className="px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 disabled:opacity-60 text-rose-700 text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            {req.status === 'approved' ? 'Approved' : 'Declined'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default SubscriptionRequestsTable;
