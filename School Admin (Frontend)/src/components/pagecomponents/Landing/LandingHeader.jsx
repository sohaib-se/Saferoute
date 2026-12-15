import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MdArrowForward, MdLogout, MdVerified } from 'react-icons/md';
import safeRouteLogo from '../../../assets/logo.png';
import { clearAllCaches } from '../../../services/cacheUtils';

const getDisplaySchoolName = () => {
  try {
    const cached = JSON.parse(localStorage.getItem('schoolProfile') || '{}');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return cached.schoolName || user?.schoolName || user?.name || 'Your School';
  } catch {
    return 'Your School';
  }
};

const LandingHeader = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem('isLoggedIn') === 'true'
  );
  const [schoolName, setSchoolName] = useState(getDisplaySchoolName);

  useEffect(() => {
    const sync = () => {
      setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true');
      setSchoolName(getDisplaySchoolName());
    };
    window.addEventListener('school-profile-updated', sync);
    window.addEventListener('user-profile-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('school-profile-updated', sync);
      window.removeEventListener('user-profile-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const handleSignOut = () => {
    clearAllCaches();
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 h-16 flex items-center justify-between">
        {/* SafeRoute Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0 p-1 overflow-hidden">
            <img src={safeRouteLogo} alt="SafeRoute Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-slate-900 tracking-tight leading-none">
                SafeRoute
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100">
                School Transport
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium hidden sm:block">
              Fleet &amp; Student Safety
            </p>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-600">
          <a href="#features" className="hover:text-blue-600 transition-colors">
            Platform Features
          </a>
          <a href="#preview" className="hover:text-blue-600 transition-colors">
            Live Telematics
          </a>
          <a href="#pricing" className="hover:text-blue-600 transition-colors">
            Pricing
          </a>
          <a href="#about" className="hover:text-blue-600 transition-colors">
            About SafeRoute
          </a>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              {/* Signed-in school chip */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 max-w-[220px]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-[11px] font-bold text-emerald-700 truncate">
                  {schoolName}
                </span>
                <MdVerified size={12} className="text-emerald-500 shrink-0" />
              </div>

              {/* Admin Panel shortcut */}
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs shadow-blue-500/20 transition-all hover:shadow-md cursor-pointer"
              >
                <span>Admin Panel</span>
                <MdArrowForward className="w-3.5 h-3.5" />
              </button>

              {/* Sign Out */}
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200/80 transition-all cursor-pointer shrink-0"
              >
                <MdLogout size={16} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/70 rounded-xl transition-all"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs shadow-blue-500/20 transition-all hover:shadow-md cursor-pointer"
              >
                <span>Register School</span>
                <MdArrowForward className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
