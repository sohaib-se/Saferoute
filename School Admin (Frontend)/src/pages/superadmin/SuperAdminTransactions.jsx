import { useEffect, useState } from 'react';
import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import TransactionsTable from '../../components/pagecomponents/SuperAdmin/Transactions/TransactionsTable';
import { getSubscriptionRequests } from '../../services/subscriptionService';
import { MdReceipt } from 'react-icons/md';
import { formatPlanPrice } from '../../data/pricingPlans';

const STATUS_MAP = {
  approved: 'verified',
  declined: 'rejected',
  pending: 'pending',
};

const mapRow = (r) => ({
  id: r.id,
  schoolName: r.school_name,
  plan: r.plan,
  amount: r.amount,
  currency: r.currency || 'USD',
  date: r.submitted_at ? new Date(r.submitted_at).toLocaleDateString() : '—',
  paymentMethod: r.payment_method || '—',
  reference: r.reference_note || '—',
  screenshotUrl: r.screenshot_url,
  screenshotName: r.screenshot_name,
  status: STATUS_MAP[r.status] || 'pending',
});

const SuperAdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [verifiedTotal, setVerifiedTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const rows = await getSubscriptionRequests();
        if (cancelled) return;
        const mapped = rows.map(mapRow);
        setTransactions(mapped);
        setPendingCount(rows.filter((r) => r.status === 'pending').length);
        setVerifiedTotal(
          rows
            .filter((r) => r.status === 'approved')
            .reduce((sum, r) => sum + (r.amount || 0), 0)
        );
      } catch (err) {
        setError(err.message || 'Failed to load transactions.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SuperAdminLayout pageTitle="Transactions" pendingCount={pendingCount}>
      {/* Page heading */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Transactions</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            All payment transactions with screenshots and verification status.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-violet-50 px-3.5 py-1.5 rounded-full border border-violet-100 shadow-xs">
          <MdReceipt size={14} className="text-violet-600" />
          <span className="text-xs font-semibold text-violet-700">
            {formatPlanPrice(verifiedTotal)} Verified
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
          {error}
        </div>
      )}

      <TransactionsTable transactions={transactions} loading={loading} />
    </SuperAdminLayout>
  );
};

export default SuperAdminTransactions;
