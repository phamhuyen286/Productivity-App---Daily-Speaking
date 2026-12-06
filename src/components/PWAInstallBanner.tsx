import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={() => void install()}
          className={`inline-flex items-center gap-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-3.5 py-2 text-xs' : 'px-4 py-2.5 text-xs'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          Install App
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F7F8FA] text-[#0F172A] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-3.5 py-2 text-xs' : 'px-4 py-2.5 text-xs'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-[#1D4ED8]" />
          {isIOS ? 'Install on iPhone' : 'Install for iOS (Huyen)'}
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 pb-8 sm:pb-6 shadow-xl space-y-5">
            <div className="w-10 h-1.5 bg-[#CBD5E1] rounded-full mx-auto sm:hidden" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h3 id="ios-install-title" className="font-display text-xl font-medium text-[#0F172A]">
                  Install Cadence 30 on iPhone
                </h3>
                <p className="text-xs text-[#64748B]">
                  Runs full-screen like a native iOS app and works offline once added to Huyen’s Home Screen.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close install guide"
                onClick={() => setShowIOSGuide(false)}
                className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-sm text-[#334155]">
              <li className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC]">
                <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] pt-0.5">01.</span>
                <span>
                  Open your GitHub Pages URL in <strong>Safari</strong> on iPhone (Chrome on iOS does not
                  allow Home Screen installs).
                </span>
              </li>
              <li className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC]">
                <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] pt-0.5">02.</span>
                <span className="inline-flex flex-wrap items-center gap-1">
                  Tap the <strong>Share</strong> icon <Share className="w-3.5 h-3.5 inline text-[#1D4ED8]" /> at
                  the bottom of Safari.
                </span>
              </li>
              <li className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC]">
                <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] pt-0.5">03.</span>
                <span>
                  Scroll down, tap <strong>Add to Home Screen</strong>, and tap <strong>Add</strong>. Your
                  microphone recordings, pitch tracker, and 30-day progress stay saved privately on your iPhone.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#FBBF24]" />
      Offline Mode — All drills and local progress remain available.
    </div>
  );
}
