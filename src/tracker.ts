import { STORE_CONFIG } from './storeConfig';

const TRACK_URL = `${STORE_CONFIG.adminApiUrl}/api/t`;

/**
 * Fire-and-forget analytics event to the admin panel.
 * No cookies or storage are used; failures are silently ignored.
 */
export function sendEvent(data: Record<string, unknown>): void {
  try {
    const body = JSON.stringify(data);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const ok = navigator.sendBeacon(TRACK_URL, new Blob([body], { type: 'text/plain' }));
      if (ok) return;
    }
    void fetch(TRACK_URL, {
      method: 'POST',
      body,
      keepalive: true,
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
    }).catch(() => {
      // ignore network errors
    });
  } catch {
    // ignore
  }
}

let firstPageView = true;

/** Page view. Only the first page view carries an external referrer. */
export function trackPageView(path: string): void {
  let referrer = '';
  if (firstPageView) {
    try {
      const ref = document.referrer;
      if (ref) {
        const refHost = new URL(ref).hostname;
        referrer = refHost === window.location.hostname ? '' : ref;
      }
    } catch {
      referrer = '';
    }
  }
  firstPageView = false;

  let utmSource = '';
  let hasClickId = 0;
  try {
    const params = new URLSearchParams(window.location.search);
    utmSource = params.get('utm_source') ?? '';
    hasClickId = params.has('gclid') || params.has('gbraid') || params.has('wbraid') ? 1 : 0;
  } catch {
    // ignore
  }

  sendEvent({ e: 'pv', p: path, r: referrer, s: utmSource, g: hasClickId });
}

let heartbeatStarted = false;

/** Heartbeat every 120 s while the tab is visible. Safe to call more than once. */
export function startHeartbeat(): () => void {
  if (heartbeatStarted) return () => undefined;
  heartbeatStarted = true;
  const timer = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      sendEvent({ e: 'hb', p: window.location.pathname });
    }
  }, 120_000);
  return () => {
    window.clearInterval(timer);
    heartbeatStarted = false;
  };
}
