'use client';

import { useEffect, useState } from 'react';

/**
 * Cookie banner plus Google Analytics 4 (added 3 December 2026, Samuel).
 * Google Analytics loads ONLY after the visitor clicks Accept (EU consent rule).
 * Reject is as easy as Accept. The choice is kept in localStorage for 180 days.
 * With GA_ID empty, nothing renders and nothing loads.
 * Traffic is read back by D:\CLAUDE CODE\website-analytics (the Website station).
 */
export const GA_ID = 'G-N8E2WJCN2E';
const KEY = 'slk-cookie-choice';
const MAX_AGE = 180 * 24 * 3600 * 1000;

function readChoice() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && Date.now() - v.t < MAX_AGE) return v.c;
  } catch { /* none */ }
  return null;
}

function loadGa() {
  if (!GA_ID || window.__slkGa) return;
  window.__slkGa = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { anonymize_ip: true });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!GA_ID) return;
    const c = readChoice();
    if (c === 'accept') loadGa();
    else if (c === null) setShow(true);
  }, []);

  // Page changes inside the site are counted by GA4's own enhanced measurement
  // (browser history events, on by default), so no manual page_view here.

  if (!show) return null;
  const choose = (c) => {
    try { localStorage.setItem(KEY, JSON.stringify({ c, t: Date.now() })); } catch { /* none */ }
    if (c === 'accept') loadGa();
    setShow(false);
  };
  const btn = { border: 0, borderRadius: 8, padding: '9px 16px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' };
  return (
    <div role="dialog" aria-label="Cookie choice" style={{ position: 'fixed', left: 16, right: 16, bottom: 16, zIndex: 2147483000, maxWidth: 720, margin: '0 auto', background: '#fff', color: '#111', borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,.35)', padding: '14px 16px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, fontSize: 14, lineHeight: 1.45 }}>
      <div style={{ flex: '1 1 300px' }}>
        We use cookies to see how visitors use this site, so we can make it better.{' '}
        <a href="/privacy-policy" style={{ color: '#1d4ed8', textDecoration: 'underline' }}>Privacy policy</a>
      </div>
      <button type="button" onClick={() => choose('reject')} style={{ ...btn, background: '#e5e7eb', color: '#111' }}>Reject</button>
      <button type="button" onClick={() => choose('accept')} style={{ ...btn, background: '#1d4ed8', color: '#fff' }}>Accept</button>
    </div>
  );
}
