import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import TransactionsTable from '../../components/pagecomponents/SuperAdmin/Transactions/TransactionsTable';
import {
  DUMMY_TRANSACTIONS,
  DUMMY_SUBSCRIPTION_REQUESTS,
} from '../../data/superadminDummyData';
import { MdReceipt } from 'react-icons/md';

const SuperAdminTransactions = () => {
  const pendingCount = DUMMY_SUBSCRIPTION_REQUESTS.filter((r) => r.status === 'pending').length;
  const verifiedTotal = DUMMY_TRANSACTIONS.filter((t) => t.status === 'verified').reduce(
    (sum, t) => sum + t.amount,
    0
  );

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
            PKR {verifiedTotal.toLocaleString()} Verified
          </span>
        </div>
      </div>

      <TransactionsTable transactions={DUMMY_TRANSACTIONS} />
    </SuperAdminLayout>
  );
};

export default SuperAdminTransactions;
