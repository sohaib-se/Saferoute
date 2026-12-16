import { useEffect, useState } from 'react';
import {
  MdAndroid,
  MdCall,
  MdCheckCircle,
  MdDirectionsBus,
  MdDownload,
  MdLocationOn,
  MdSecurity,
  MdShield,
} from 'react-icons/md';
import safeRouteLogo from '../../../assets/logo.png';
import {
  APK_APP_INFO,
  checkApkAvailability,
  formatApkSize,
  useApkDownload,
} from '../../../lib/apkDownload';
import ApkDownloadModal from './ApkDownloadModal';

const APP_CAPABILITIES = [
  {
    icon: MdLocationOn,
    color: 'bg-blue-50 text-blue-600 border-blue-100',
    title: 'Live Bus GPS Tracking',
    detail: 'Follow assigned school routes and bus stops in real time.',
  },
  {
    icon: MdDirectionsBus,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    title: 'Driver Trip & Roster',
    detail: 'Pickup/drop-off attendance checklists and trip progress.',
  },
  {
    icon: MdCall,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    title: 'In-App Voice Calling',
    detail: 'Direct audio bridge between parents, drivers, and dispatch.',
  },
  {
    icon: MdShield,
    color: 'bg-rose-50 text-rose-600 border-rose-100',
    title: 'Instant SOS Beacon',
    detail: '1-tap emergency panic signal for immediate school response.',
  },
];

const LandingAppDownload = () => {
  const { downloading, missingModalOpen, handleDownloadApk, closeMissingModal } = useApkDownload();
  const [apkMeta, setApkMeta] = useState({ checked: false, available: false, sizeLabel: null });

  useEffect(() => {
    let active = true;
    checkApkAvailability().then((status) => {
      if (!active) return;
      setApkMeta({
        checked: true,
        available: Boolean(status.available),
        sizeLabel: formatApkSize(status.sizeBytes),
      });
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="download-app" className="py-20 px-6 sm:px-10 lg:px-12 relative z-10">
      <div className="max-w-[1440px] mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_40px_rgba(0,0,0,0.04)] p-8 sm:p-12 lg:p-14">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Download CTA */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold uppercase tracking-wider">
                <MdAndroid size={14} />
                <span>SafeRoute Android App • v{APK_APP_INFO.version}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Download the SafeRoute Mobile App for Drivers &amp; Parents.
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                Install the official SafeRoute Android APK directly on driver and guardian devices.
                Sign in with the 4-digit credentials generated in your School Admin portal for
                live bus tracking, trip manifests, in-app voice calls, and SOS alerts.
              </p>

              {/* Capabilities Grid */}
              <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
                {APP_CAPABILITIES.map((cap) => {
                  const Icon = cap.icon;
                  return (
                    <div
                      key={cap.title}
                      className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70"
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${cap.color}`}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{cap.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {cap.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Download Action Row */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadApk}
                  disabled={downloading}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-70 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all hover:shadow-lg cursor-pointer"
                >
                  <MdDownload size={18} />
                  <span>{downloading ? 'Preparing APK...' : 'Download SafeRoute APK'}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 font-medium">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    <MdSecurity size={13} className="text-blue-600" />
                    {APK_APP_INFO.packageId}
                  </span>
                  <span>
                    v{APK_APP_INFO.version}
                    {apkMeta.sizeLabel ? ` • ${apkMeta.sizeLabel}` : ''}
                  </span>
                  {apkMeta.checked && apkMeta.available && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <MdCheckCircle size={13} className="text-emerald-500" />
                      Ready to install
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right App Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-7 shadow-xl relative overflow-hidden">
                <div className="absolute -top-16 -right-16 w-48 h-48 bg-blue-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10 space-y-5">
                  {/* App Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-sm shrink-0">
                        <img
                          src={safeRouteLogo}
                          alt="SafeRoute Mobile App"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white leading-tight">
                          SafeRoute Mobile
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Android APK • {APK_APP_INFO.fileName}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                      Android 8.0+
                    </span>
                  </div>

                  {/* Role Selector Preview */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                        Parent Portal
                      </p>
                      <p className="text-xs font-semibold text-white mt-1">
                        Live Bus &amp; Alerts
                      </p>
                      <p className="text-[10px] text-slate-300 mt-0.5">
                        Track child commute &amp; ETA
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        Driver Portal
                      </p>
                      <p className="text-xs font-semibold text-white mt-1">
                        Route &amp; Attendance
                      </p>
                      <p className="text-[10px] text-slate-300 mt-0.5">
                        One-tap trip &amp; SOS beacon
                      </p>
                    </div>
                  </div>

                  {/* Quick Install Guide */}
                  <div className="rounded-2xl bg-black/25 border border-white/10 p-4 space-y-2">
                    <p className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">
                      Quick Installation Steps
                    </p>
                    <ul className="space-y-1.5 text-[11px] text-slate-300">
                      <li className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-blue-500/30 text-blue-200 text-[10px] font-bold flex items-center justify-center shrink-0">
                          1
                        </span>
                        <span>Tap &quot;Download SafeRoute APK&quot; to save the installer.</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-blue-500/30 text-blue-200 text-[10px] font-bold flex items-center justify-center shrink-0">
                          2
                        </span>
                        <span>Open the APK and allow installation on your Android device.</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-blue-500/30 text-blue-200 text-[10px] font-bold flex items-center justify-center shrink-0">
                          3
                        </span>
                        <span>Log in using the 4-digit ID issued by your school admin.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ApkDownloadModal isOpen={missingModalOpen} onClose={closeMissingModal} />
    </section>
  );
};

export default LandingAppDownload;
