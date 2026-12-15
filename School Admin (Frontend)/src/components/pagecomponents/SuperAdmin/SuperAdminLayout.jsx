import SuperAdminSidebar from './SuperAdminSidebar';
import SuperAdminHeader from './SuperAdminHeader';

/**
 * Shared layout wrapper for all super admin pages.
 * Usage:
 *   <SuperAdminLayout pageTitle="Dashboard">
 *     <YourContent />
 *   </SuperAdminLayout>
 */
const SuperAdminLayout = ({ pageTitle, children, pendingCount }) => {
  return (
    <div className="h-screen flex bg-[#F8FAFC] antialiased text-slate-800 overflow-hidden font-sans">
      <SuperAdminSidebar pendingCount={pendingCount} />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        <SuperAdminHeader pageTitle={pageTitle} />
        <main className="p-8 space-y-6 flex-1 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
