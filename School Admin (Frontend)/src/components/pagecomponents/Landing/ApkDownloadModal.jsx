import { MdAndroid, MdClose, MdDownload, MdInfoOutline } from "react-icons/md";
import { APK_APP_INFO, triggerBrowserDownload } from "../../../lib/apkDownload";

const ApkDownloadModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handleDownload = () => {
    triggerBrowserDownload(APK_APP_INFO.downloadUrl, APK_APP_INFO.fileName);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
              <MdAndroid size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {APK_APP_INFO.name}
              </h3>
              <p className="text-[11px] text-slate-400">
                {APK_APP_INFO.packageId} • v{APK_APP_INFO.version}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <MdClose size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-3 text-xs text-slate-600">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-800">
            <MdInfoOutline size={16} className="shrink-0 mt-0.5 text-blue-500" />
            <p className="leading-relaxed">
              You are about to download the SafeRoute Android APK. Since it is
              distributed outside the Play Store, you may need to allow
              installation from unknown sources in your device settings.
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span>File</span>
            <span className="font-semibold text-slate-700">{APK_APP_INFO.fileName}</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span>Size</span>
            <span className="font-semibold text-slate-700">153.6 MB</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span>Source</span>
            <span className="font-semibold text-slate-700">Google Drive</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex gap-2.5 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <MdDownload size={15} />
            Download APK
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApkDownloadModal;
