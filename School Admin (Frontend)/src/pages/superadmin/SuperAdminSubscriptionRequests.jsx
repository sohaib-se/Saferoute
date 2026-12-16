import { useCallback, useEffect, useState } from 'react';
import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import SubscriptionRequestsTable from '../../components/pagecomponents/SuperAdmin/SubscriptionRequests/SubscriptionRequestsTable';
import {
  getSubscriptionRequests,
  approveSubscriptionRequest,
  updateSubscriptionRequestStatus,
} from '../../services/subscriptionService';
import { MdPendingActions } from 'react-icons/md';

const mapRow = (r) => ({
  id: r.id,
  schoolId: r.school_id,
  schoolName: r.school_name,
  adminName: r.admin_name,
  email: r.email,
  plan: r.plan,
  billingCycle: r.billing_cycle,
  amount: r.amount,
  currency: r.currency || 'USD',
  submittedOn: r.submitted_at ? new Date(r.submitted_at).toLocaleDateString() : '—',
  screenshotUrl: r.screenshot_url,
  screenshotName: r.screenshot_name,
  status: r.status,
  notes: r.notes || '',
});

const SuperAdminSubscriptionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await getSubscriptionRequests();
      setRequests(rows.map(mapRow));
    } catch (err) {
      setError(err.message || 'Failed to load subscription requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  const handleUpdateRequest = async (id, newStatus) => {
    const target = requests.find((r) => r.id === id);
    setUpdatingId(id);
    setError('');
    try {
      if (newStatus === 'approved' && target) {
        await approveSubscriptionRequest({
          id: target.id,
          school_id: target.schoolId,
          plan: target.plan,
          billing_cycle: target.billingCycle,
          amount: target.amount,
          currency: target.currency,
        });
      } else {
        await updateSubscriptionRequestStatus(
          id,
          newStatus,
          `Declined on ${new Date().toLocaleDateString()}`
        );
      }
      await load();
    } catch (err) {
      setError(err.message || 'Failed to update the request. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <SuperAdminLayout pageTitle="Subscription Requests" pendingCount={pendingCount}>
      {/* Page heading */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Subscription Requests
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manually verify payment screenshots and approve or decline subscription requests.
          </p>
        </div>
        {pendingCount > 0 && (
          <div className="inline-flex items-center gap-2 bg-amber-50 px-3.5 py-1.5 rounded-full border border-amber-200 shadow-xs">
            <MdPendingActions size={14} className="text-amber-600" />
            <span className="text-xs font-semibold text-amber-700">
              {pendingCount} Pending Verification{pendingCount !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
          {error}
        </div>
      )}

      <SubscriptionRequestsTable
        requests={requests}
        loading={loading}
        updatingId={updatingId}
        onUpdateRequest={handleUpdateRequest}
      />
    </SuperAdminLayout>
  );
};

export default SuperAdminSubscriptionRequests;
