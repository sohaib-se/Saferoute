import SuperAdminLoginHeader from '../../components/pagecomponents/SuperAdmin/login/SuperAdminLoginHeader';
import SuperAdminLoginForm from '../../components/pagecomponents/SuperAdmin/login/SuperAdminLoginForm';

const SuperAdminLoginPage = ({ onLogin }) => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] relative overflow-hidden font-sans p-4 antialiased">
      {/* Ambient glows — violet-toned to distinguish from school admin login */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-violet-100/40 via-violet-50/20 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-violet-100/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-slate-200/40 rounded-full blur-3xl pointer-events-none" />

      {/* Card */}
      <div className="relative w-full max-w-[420px] mx-auto z-10">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] px-8 py-8">
          <SuperAdminLoginHeader />
          <SuperAdminLoginForm onLogin={onLogin} />
        </div>

        <p className="text-center text-[11px] text-slate-400 mt-5">
          © {new Date().getFullYear()} SafeRoute — All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default SuperAdminLoginPage;
