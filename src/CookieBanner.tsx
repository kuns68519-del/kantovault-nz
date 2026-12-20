import React, { useEffect, useState } from 'react';
import { Cookie } from 'lucide-react';

// Cookie consent bar wired to Google Consent Mode v2.
// The default (denied) state and any saved choice are applied in index.html before the Google tag loads;
// this component shows the bar until the visitor chooses, and updates consent when they do.
export const CONSENT_KEY = 'kv-cookie-consent';
export const OPEN_COOKIE_SETTINGS_EVENT = 'kv-open-cookie-settings';

type Choice = 'granted' | 'denied';
type GtagFn = (...args: unknown[]) => void;

function applyConsent(choice: Choice) {
  const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
  if (typeof gtag !== 'function') return;
  gtag('consent', 'update', {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  });
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}

interface CookieBannerProps {
  onNavigate: (path: string) => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({ onNavigate }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(CONSENT_KEY);
    } catch {
      saved = null;
    }
    if (saved !== 'granted' && saved !== 'denied') {
      const t = window.setTimeout(() => setVisible(true), 600);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const open = () => setVisible(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
  }, []);

  const choose = (choice: Choice) => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      /* storage unavailable — apply for this visit only */
    }
    applyConsent(choice);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie preferences"
      className="animate-fade-up fixed inset-x-0 bottom-0 z-[70] border-t border-[#E3E3E3] bg-white/95 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-8 lg:px-10">
        <div className="flex items-start gap-3">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-[#C9922B]" strokeWidth={1.5} />
          <p className="text-[13px] leading-relaxed text-[#4B4B4B]">
            <span className="font-medium text-[#0B0B0C]">We value your privacy.</span> We use essential storage to run
            the store (your bag and watchlist) and Google cookies to measure our advertising. Choose &ldquo;Necessary
            only&rdquo; to opt out of advertising cookies — you can change your choice at any time via &ldquo;Cookie
            settings&rdquo; in the footer.{' '}
            <a
              href="/privacy"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  onNavigate('/privacy');
                }
              }}
              className="font-medium text-[#9B6D16] underline underline-offset-2 hover:text-[#0B0B0C]"
            >
              Privacy Policy
            </a>
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose('denied')}
            className="flex-1 border border-[#0B0B0C] bg-white px-5 py-2.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#0B0B0C] transition-colors hover:bg-[#F4F2EC] md:flex-none"
          >
            Necessary only
          </button>
          <button
            type="button"
            onClick={() => choose('granted')}
            className="flex-1 border border-[#0B0B0C] bg-[#0B0B0C] px-5 py-2.5 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#2A2A2A] md:flex-none"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
};
