import { useEffect, useState } from 'react';
import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import SADashboardStatCards from '../../components/pagecomponents/SuperAdmin/Dashboard/SADashboardStatCards';
import SARecentActivity from '../../components/pagecomponents/SuperAdmin/Dashboard/SARecentActivity';
import SASchoolsOverview from '../../components/pagecomponents/SuperAdmin/Dashboard/SASchoolsOverview';
import {
  getDashboardStats,
  getRecentActivity,
  getRegisteredSchools,
  getSubscriptionRequests,
} from '../../services/subscriptionService';

const DEFAULT_STATS = {
  totalSchools: 0,
  activeSubscriptions: 0,
  pendingRequests: 0,
  totalTransactions: 0,
  verifiedAmount: 0,
};

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs animate-pulse">
    <div className="h-3 w-24 bg-slate-200 rounded mb-3" />
    <div className="h-7 w-16 bg-slate-200 rounded mb-2" />
    <div className="h-2.5 w-32 bg-slate-100 rounded" />
  </div>
);

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [activities, setActivities] = useState([]);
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
        const [statsRes, activityRes, accountsRes, requestsRes] = await Promise.allSettled([
          getDashboardStats(),
          getRecentActivity(5),
          getRegisteredSchools(),
          getSubscriptionRequests(),
        ]);

        if (cancelled) return;
        if (statsRes.status === 'fulfilled') setStats(statsRes.value);
        if (activityRes.status === 'fulfilled') setActivities(activityRes.value);
        if (accountsRes.status === 'fulfilled') setAccounts(accountsRes.value);
        if (requestsRes.status === 'fulfilled') {
          setPendingCount(requestsRes.value.filter((r) => r.status === 'pending').length);
        }
        if (
          statsRes.status === 'rejected' &&
          accountsRes.status === 'rejected' &&
          requestsRes.status === 'rejected'
        ) {
          setError('Could not reach the database. Please check your connection and refresh.');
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
    <SuperAdminLayout pageTitle="Dashboard" pendingCount={pendingCount}>
      {/* Page heading */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            SafeRoute platform overview — schools, subscriptions &amp; revenue.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full border border-slate-200/80 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
          <span className="text-xs font-semibold text-slate-700">Management Portal</span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <SADashboardStatCards stats={stats} />
      )}

      {/* Activity + Schools */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SARecentActivity activities={activities} loading={loading} />
        <SASchoolsOverview accounts={accounts} loading={loading} />
      </div>
    </SuperAdminLayout>
  );
};

export default SuperAdminDashboard;
