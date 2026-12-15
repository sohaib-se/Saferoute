import { useState } from 'react';
import { MdSearch, MdSchool, MdClose, MdEmail, MdPhone, MdLocationOn, MdPeople, MdPending } from 'react-icons/md';

const AccountTypeBadge = ({ type }) => {
  if (type === 'subscribed')
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
        Subscribed
      </span>
    );
  return (
    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
      Free Trial
    </span>
  );
};

const SubStatusBadge = ({ status }) => {
  const map = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    expiring_soon: 'bg-amber-50 text-amber-700 border-amber-100',
    trial: 'bg-blue-50 text-blue-700 border-blue-100',
  };
  const labels = { active: 'Active', expiring_soon: 'Expiring Soon', trial: 'Trial' };
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${map[status] || 'bg-slate-100 text-slate-500'}`}
    >
      {labels[status] || status}
    </span>
  );
};

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-2">
    <Icon size={14} className="text-slate-400 mt-0.5 shrink-0" />
    <div>
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="text-xs font-semibold text-slate-700 break-all">{value || '—'}</p>
    </div>
  </div>
);

const DetailModal = ({ school, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    onClick={onClose}
  >
    <div
      className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-800">School Details</h3>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
        >
          <MdClose size={16} />
        </button>
      </div>

      <div className="p-5 space-y-4">
        {/* Logo placeholder */}
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
            <MdSchool size={28} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{school.schoolName}</p>
            <p className="text-xs text-slate-500 font-mono truncate">{school.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <InfoItem icon={MdEmail} label="School Email" value={school.email} />
          <InfoItem icon={MdPhone} label="Phone" value={school.phone} />
          <InfoItem icon={MdLocationOn} label="City" value={school.city} />
          <InfoItem icon={MdPeople} label="Registered On" value={school.registeredOn} />
        </div>

        <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[11px] text-slate-400 mb-1">Account Type</p>
            <AccountTypeBadge type={school.accountType} />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 mb-1">Subscription</p>
            <SubStatusBadge status={school.subscriptionStatus} />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 mb-1">Plan</p>
            <span className="text-xs font-semibold text-slate-700 capitalize">
              {school.plan || 'None'}
            </span>
          </div>
          <div>
            <p className="text-[11px] text-slate-400 mb-1">Pending Request</p>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                school.pendingRequest
                  ? 'bg-amber-50 text-amber-700 border-amber-100'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              {school.pendingRequest && <MdPending size={11} />}
              {school.pendingRequest ? 'Yes' : 'No'}
            </span>
          </div>
        </div>

        {school.address && (
          <div className="pt-3 border-t border-slate-100">
            <p className="text-[11px] text-slate-400 mb-1">Campus Address</p>
            <p className="text-xs font-medium text-slate-700 leading-relaxed">{school.address}</p>
          </div>
        )}
      </div>
    </div>
  </div>
);

const SkeletonRow = () => (
  <tr>
    {Array.from({ length: 7 }).map((_, i) => (
      <td key={i} className="px-5 py-4">
        <div className="h-3 bg-slate-200 rounded animate-pulse" />
      </td>
    ))}
  </tr>
);

const RegisteredAccountsTable = ({ accounts = [], loading = false }) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [detailSchool, setDetailSchool] = useState(null);

  const filtered = accounts.filter((a) => {
    const q = search.toLowerCase();
    const matchSearch =
      (a.schoolName || '').toLowerCase().includes(q) ||
      (a.email || '').toLowerCase().includes(q) ||
      (a.city || '').toLowerCase().includes(q);
    const matchType = filterType === 'all' || a.accountType === filterType;
    return matchSearch && matchType;
  });

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'subscribed', label: 'Subscribed' },
    { key: 'free_trial', label: 'Free Trial' },
  ];

  return (
    <>
      {detailSchool && (
        <DetailModal school={detailSchool} onClose={() => setDetailSchool(null)} />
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
              placeholder="Search school, email or city..."
              className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400 transition-all"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilterType(t.key)}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  filterType === t.key
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <span className="ml-auto text-[11px] font-semibold text-slate-400">
            {filtered.length} account{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {[
                  'School Name',
                  'Admin Email',
                  'City',
                  'Registered',
                  'Account Type',
                  'Status',
                  'Actions',
                ].map((h) => (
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
                  <SkeletonRow />
                </>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400 text-xs">
                    No accounts found.
                  </td>
                </tr>
              ) : (
                filtered.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{acc.schoolName}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{acc.id.slice(0, 8)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-700 break-all">{acc.email || '—'}</p>
                      <p className="text-[11px] text-slate-400">{acc.phone || ''}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{acc.city || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-600">{acc.registeredOn}</td>
                    <td className="px-5 py-3.5">
                      <AccountTypeBadge type={acc.accountType} />
                    </td>
                    <td className="px-5 py-3.5">
                      <SubStatusBadge status={acc.subscriptionStatus} />
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => setDetailSchool(acc)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-violet-50 hover:text-violet-600 text-slate-600 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default RegisteredAccountsTable;
