import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import ActiveSubscriptionsTable from '../../components/pagecomponents/SuperAdmin/ActiveSubscriptions/ActiveSubscriptionsTable';
import {
  DUMMY_ACTIVE_SUBSCRIPTIONS,
  DUMMY_SUBSCRIPTION_REQUESTS,
} from '../../data/superadminDummyData';
import { MdVerified } from 'react-icons/md';

const SuperAdminActiveSubscriptions = () => {
  const pendingCount = DUMMY_SUBSCRIPTION_REQUESTS.filter((r) => r.status === 'pending').length;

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
            {DUMMY_ACTIVE_SUBSCRIPTIONS.length} Active Plan{DUMMY_ACTIVE_SUBSCRIPTIONS.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <ActiveSubscriptionsTable subscriptions={DUMMY_ACTIVE_SUBSCRIPTIONS} />
    </SuperAdminLayout>
  );
};

export default SuperAdminActiveSubscriptions;
