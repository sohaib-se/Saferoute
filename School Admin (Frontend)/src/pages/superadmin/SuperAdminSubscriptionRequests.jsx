import { useState } from 'react';
import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import SubscriptionRequestsTable from '../../components/pagecomponents/SuperAdmin/SubscriptionRequests/SubscriptionRequestsTable';
import { DUMMY_SUBSCRIPTION_REQUESTS } from '../../data/superadminDummyData';
import { MdPendingActions } from 'react-icons/md';

const SuperAdminSubscriptionRequests = () => {
  const [requests, setRequests] = useState(DUMMY_SUBSCRIPTION_REQUESTS);

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  const handleUpdateRequest = (id, newStatus) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: newStatus,
              notes:
                newStatus === 'approved'
                  ? `Manually approved on ${new Date().toLocaleDateString()}`
                  : `Declined on ${new Date().toLocaleDateString()}`,
            }
          : r
      )
    );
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
          <div className="inline-flex items-center gap-2 bg-amber-50 px-3.5 py-1.5 rounded-full border border-amber-200 shadow-xs animate-pulse">
            <MdPendingActions size={14} className="text-amber-600" />
            <span className="text-xs font-semibold text-amber-700">
              {pendingCount} Pending Verification{pendingCount !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      <SubscriptionRequestsTable requests={requests} onUpdateRequest={handleUpdateRequest} />
    </SuperAdminLayout>
  );
};

export default SuperAdminSubscriptionRequests;
