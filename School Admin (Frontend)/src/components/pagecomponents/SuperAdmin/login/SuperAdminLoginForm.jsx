import { useState } from 'react';
import { MdEmail, MdLock, MdErrorOutline, MdArrowForward } from 'react-icons/md';
import { SUPER_ADMIN_CREDENTIALS, superAdminLogin } from '../../../../data/superadminDummyData';

const SuperAdminLoginForm = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate a brief async check
    await new Promise((r) => setTimeout(r, 600));

    if (
      email.trim().toLowerCase() === SUPER_ADMIN_CREDENTIALS.email &&
      password === SUPER_ADMIN_CREDENTIALS.password
    ) {
      superAdminLogin();
      onLogin();
    } else {
      setError('Invalid email or password. Please try again.');
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium">
          <MdErrorOutline className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Email */}
      <div>
        <label htmlFor="sa-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Admin Email
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <MdEmail className="w-4 h-4" />
          </div>
          <input
            id="sa-email"
            type="email"
            placeholder="superadmin@saferoute.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none transition-all"
          />
        </div>
      </div>

      {/* Password */}
      <div>
        <label htmlFor="sa-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <MdLock className="w-4 h-4" />
          </div>
          <input
            id="sa-password"
            type="password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none transition-all"
          />
        </div>
      </div>

      {/* Submit */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[#0F172A] hover:bg-slate-800 active:scale-[0.99] text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <span>{loading ? 'Verifying...' : 'Access Super Admin Panel'}</span>
          {!loading && <MdArrowForward className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Hint */}
      <div className="text-center pt-3 border-t border-slate-100">
        <p className="text-[11px] text-slate-400">
          This portal is restricted to SafeRoute management only.
        </p>
      </div>
    </form>
  );
};

export default SuperAdminLoginForm;
