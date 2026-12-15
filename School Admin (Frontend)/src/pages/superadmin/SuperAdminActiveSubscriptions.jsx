import { useEffect, useState } from 'react';
import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import ActiveSubscriptionsTable from '../../components/pagecomponents/SuperAdmin/ActiveSubscriptions/ActiveSubscriptionsTable';
import {
  getActiveSubscriptions,
  getSubscriptionRequests,
} from '../../services/subscriptionService';
import { MdVerified } from 'react-icons/md';

const EXPIRING_SOON_DAYS = 14;

const mapRow = (s) => {
  const expiresAt = s.expires_at ? new Date(s.expires_at) : null;
  let status = s.status === 'active' ? 'active' : s.status;
  if (expiresAt) {
    const daysLeft = (expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    if (daysLeft >= 0 && daysLeft <= EXPIRING_SOON_DAYS) {
      status = 'expiring_soon';
    }
  }
  return {
    id: s.id,
    requestId: s.request_id,
    schoolName: s.schools?.name || 'Unknown School',
    plan: s.plan,
    billingCycle: s.billing_cycle,
    amount: s.amount,
    currency: s.currency || 'PKR',
    startDate: s.starts_at ? new Date(s.starts_at).toLocaleDateString() : '—',
    expiryDate: expiresAt ? expiresAt.toLocaleDateString() : '—',
    status,
  };
};

const SuperAdminActiveSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [subsRes, reqsRes] = await Promise.allSettled([
          getActiveSubscriptions(true),
          getSubscriptionRequests(),
        ]);
        if (cancelled) return;
        if (subsRes.status === 'fulfilled') {
          setSubscriptions(subsRes.value.map(mapRow));
        } else {
          setError(subsRes.reason?.message || 'Failed to load subscriptions.');
        }
        if (reqsRes.status === 'fulfilled') {
          setPendingCount(reqsRes.value.filter((r) => r.status === 'pending').length);
        }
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
    <SuperAdminLayout pageTitle="Active Subscriptions" pendingCount={pendingCount}>
      {/* Page heading */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Active Subscriptions</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            All currently active and expiring-soon school subscriptions.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 shadow-xs">
          <MdVerified size={14} className="text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700">
            {subscriptions.length} Active Plan{subscriptions.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
          {error}
        </div>
      )}

      <ActiveSubscriptionsTable subscriptions={subscriptions} loading={loading} />
    </SuperAdminLayout>
  );
};

export default SuperAdminActiveSubscriptions;
