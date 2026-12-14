import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import RegisteredAccountsTable from '../../components/pagecomponents/SuperAdmin/RegisteredAccounts/RegisteredAccountsTable';
import {
  DUMMY_REGISTERED_ACCOUNTS,
  DUMMY_SUBSCRIPTION_REQUESTS,
} from '../../data/superadminDummyData';
import { MdSchool } from 'react-icons/md';

const SuperAdminRegisteredAccounts = () => {
  const pendingCount = DUMMY_SUBSCRIPTION_REQUESTS.filter((r) => r.status === 'pending').length;

  return (
    <SuperAdminLayout pageTitle="Registered Accounts" pendingCount={pendingCount}>
      {/* Page heading */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Registered Accounts</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            All schools registered on SafeRoute — free trial and subscribed.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-100 shadow-xs">
          <MdSchool size={14} className="text-blue-600" />
          <span className="text-xs font-semibold text-blue-700">
            {DUMMY_REGISTERED_ACCOUNTS.length} Registered School{DUMMY_REGISTERED_ACCOUNTS.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <RegisteredAccountsTable accounts={DUMMY_REGISTERED_ACCOUNTS} />
    </SuperAdminLayout>
  );
};

export default SuperAdminRegisteredAccounts;
