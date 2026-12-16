import { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, X, Smartphone } from 'lucide-react';

const DISMISS_KEY = 'pakjai_install_banner_dismissed_at';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function detectPlatform() {
  if (typeof window === 'undefined') return 'other';
  const ua = window.navigator.userAgent || '';
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

function isRunningStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function wasRecentlyDismissed() {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return !Number.isNaN(ts) && Date.now() - ts < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export default function InstallGuideBanner() {
  const [visible, setVisible] = useState(
    () => !isRunningStandalone() && !wasRecentlyDismissed()
  );
  const [platform] = useState(() => detectPlatform());
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="แนะนำการติดตั้งแอป"
      className="relative rounded-2xl border border-[#2E6F40]/25 bg-[#E8F2EB]/90 p-3.5 text-xs text-[#1F2937] shadow-2xs"
    >
      <div className="flex items-start gap-2.5 pr-9">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2E6F40] text-white shadow-2xs">
          <Smartphone className="h-4 w-4" />
        </span>

        <div className="min-w-0 space-y-1">
          <p className="font-bold text-[#1F2937]">
            เพิ่ม pakjai ไว้ที่หน้าจอหลัก
          </p>

          {platform === 'ios' ? (
            <p className="text-[11px] leading-relaxed text-[#1F2937]/85">
              แตะปุ่ม{' '}
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#2E6F40]">
                <Share className="h-3 w-3" /> แชร์ (Share)
              </span>{' '}
              ด้านล่างของ Safari แล้วเลือก{' '}
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#2E6F40]">
                <PlusSquare className="h-3 w-3" /> เพิ่มไปยังหน้าจอโฮม
              </span>
            </p>
          ) : platform === 'android' ? (
            <div className="space-y-2">
              <p className="text-[11px] leading-relaxed text-[#1F2937]/85">
                {deferredPrompt
                  ? 'ติดตั้งเป็นแอปบนมือถือเพื่อเปิดดูพิกัดฟรีได้เร็วขึ้นและใช้งานตอนเน็ตอ่อนได้'
                  : 'แตะเมนู ⋮ มุมขวาบนของ Chrome แล้วเลือก “เพิ่มลงในหน้าจอหลัก” (Install app)'}
              </p>
              {deferredPrompt && (
                <button
                  type="button"
                  onClick={handleNativeInstall}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#2E6F40] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#235731]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>ติดตั้งแอป pakjai</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[11px] leading-relaxed text-[#1F2937]/85">
                เปิดผ่านมือถือแล้วกด “เพิ่มไปยังหน้าจอหลัก” เพื่อใช้งานเหมือนแอปจริงได้ฟรีแม้สัญญาณอ่อน
              </p>
              {deferredPrompt && (
                <button
                  type="button"
                  onClick={handleNativeInstall}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#2E6F40] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#235731]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>ติดตั้งแอป pakjai</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="ปิดคำแนะนำการติดตั้ง"
        className="absolute top-1 right-1 flex h-11 w-11 items-center justify-center rounded-full text-[#5B6472] transition-colors hover:bg-white/70 hover:text-[#1F2937]"
      >
        <X className="h-4 w-4" />
      </button>
    </aside>
  );
}
