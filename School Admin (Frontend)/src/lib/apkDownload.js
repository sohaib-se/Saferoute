import { useCallback, useState } from 'react';

export const APK_APP_INFO = {
  name: 'SafeRoute Mobile App',
  packageId: 'com.saferoute.app',
  version: '1.0.0',
  fileName: 'SafeRoute-v1.0.0.apk',
  localPath: '/downloads/saferoute-app.apk',
  downloadUrl:
    import.meta.env.VITE_APK_DOWNLOAD_URL ||
    'https://drive.google.com/uc?export=download&id=1WvDaeM5SK88lDtZ625SX7D6UNLoWVpdh',
};

const isRemoteUrl = (url) => /^https?:\/\//i.test(url);

/**
 * Checks whether the configured APK binary is reachable and is not an SPA HTML fallback.
 */
export const checkApkAvailability = async (url = APK_APP_INFO.downloadUrl) => {
  if (isRemoteUrl(url)) {
    return { available: true, isRemote: true, url };
  }

  try {
    const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    // Vite / SPA servers return 200 text/html (index.html) for missing static assets.
    if (!res.ok || contentType.includes('text/html')) {
      return { available: false, reason: 'missing', url };
    }
    const len = Number(res.headers.get('content-length') || 0);
    return { available: true, isRemote: false, sizeBytes: len || null, url };
  } catch {
    return { available: false, reason: 'network', url };
  }
};

/**
 * Triggers a native browser file download for the APK URL.
 */
export const triggerBrowserDownload = (
  url = APK_APP_INFO.downloadUrl,
  fileName = APK_APP_INFO.fileName
) => {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  if (isRemoteUrl(url)) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
};

/**
 * Formats byte size into a human-readable MB label.
 */
export const formatApkSize = (bytes) => {
  if (!bytes || Number.isNaN(bytes)) return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
};

/**
 * Shared React hook for triggering APK downloads and handling missing-binary feedback.
 */
export const useApkDownload = () => {
  const [downloading, setDownloading] = useState(false);
  const [missingModalOpen, setMissingModalOpen] = useState(false);

  const handleDownloadApk = useCallback(async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const status = await checkApkAvailability();
      if (!status.available) {
        setMissingModalOpen(true);
        return;
      }
      triggerBrowserDownload(status.url, APK_APP_INFO.fileName);
    } finally {
      setDownloading(false);
    }
  }, [downloading]);

  const closeMissingModal = useCallback(() => {
    setMissingModalOpen(false);
  }, []);

  return {
    downloading,
    missingModalOpen,
    handleDownloadApk,
    closeMissingModal,
  };
};
