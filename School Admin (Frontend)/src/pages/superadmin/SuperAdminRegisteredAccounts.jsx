import { useEffect, useState } from 'react';
import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import RegisteredAccountsTable from '../../components/pagecomponents/SuperAdmin/RegisteredAccounts/RegisteredAccountsTable';
import {
  getRegisteredSchools,
  getSubscriptionRequests,
} from '../../services/subscriptionService';
import { MdSchool } from 'react-icons/md';

const SuperAdminRegisteredAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [accountsRes, reqsRes] = await Promise.allSettled([
          getRegisteredSchools(),
          getSubscriptionRequests(),
        ]);
        if (cancelled) return;
        if (accountsRes.status === 'fulfilled') {
          setAccounts(accountsRes.value);
        } else {
          setError(accountsRes.reason?.message || 'Failed to load registered schools.');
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
            {accounts.length} Registered School{accounts.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
          {error}
        </div>
      )}

      <RegisteredAccountsTable accounts={accounts} loading={loading} />
    </SuperAdminLayout>
  );
};

export default SuperAdminRegisteredAccounts;
