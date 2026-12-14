import SuperAdminLayout from '../../components/pagecomponents/SuperAdmin/SuperAdminLayout';
import SADashboardStatCards from '../../components/pagecomponents/SuperAdmin/Dashboard/SADashboardStatCards';
import SARecentActivity from '../../components/pagecomponents/SuperAdmin/Dashboard/SARecentActivity';
import SASchoolsOverview from '../../components/pagecomponents/SuperAdmin/Dashboard/SASchoolsOverview';
import { getDashboardStats, DUMMY_RECENT_ACTIVITY, DUMMY_SUBSCRIPTION_REQUESTS } from '../../data/superadminDummyData';

const SuperAdminDashboard = () => {
  const stats = getDashboardStats();
  const pendingCount = DUMMY_SUBSCRIPTION_REQUESTS.filter((r) => r.status === 'pending').length;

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

      {/* Stat cards */}
      <SADashboardStatCards stats={stats} />

      {/* Activity + Schools */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SARecentActivity activities={DUMMY_RECENT_ACTIVITY} />
        <SASchoolsOverview />
      </div>
    </SuperAdminLayout>
  );
};

export default SuperAdminDashboard;
