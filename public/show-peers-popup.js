/* Show Peers pop-up (Samuel, 11 December 2026). One file for every page: loaded by both
   layouts and by the standalone pages in public/resources and public/toolkits.
   Computer: shows when the mouse leaves through the top of the window (on its way to close the tab).
   Phone and tablet: shows at 40% of the page, because there is no mouse to follow.
   Closed or clicked: stays away for 30 days. To switch it off everywhere: set ON to false. */
(function () {
  'use strict';
  var ON = true;
  var URL_ = 'https://showpeers.slkmediaagency.com/?from=website-popup';
  var KEY = 'slk-show-peers-popup';
  var AWAY_MS = 30 * 864e5;
  var MIN_MS = 3000; // a mouse still on its way in from the address bar is not leaving
  var SCROLL_PART = 0.4;
  // Never where people buy, just paid, prepare a call, or read legal text.
  var SKIP = /^\/(pricing|thank-you|payment-failed|pre-call|privacy-policy|terms-and-conditions|podcast-toolkits\/thank-you)(\/|$)/;

  if (!ON || window.top !== window || window.__showPeersPopup) return;
  window.__showPeersPopup = true;

  var start = Date.now();
  var host = null;
  var shownOn = null;

  function away() {
    try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < AWAY_MS; } catch (e) { return false; }
  }
  function remember() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* private mode */ }
  }
  function allowed() {
    return !host && !away() && shownOn !== location.pathname && !SKIP.test(location.pathname) &&
      Date.now() - start >= MIN_MS && !document.querySelector('[aria-label="Cookie choice"]');
  }

  // Stay above the bottom bar when it is out, and above the chat bubble on a phone.
  function place() {
    if (!host) return;
    if (SKIP.test(location.pathname)) return remove();
    var bar = document.querySelector('.sticky-cta.visible');
    var phone = window.innerWidth <= 600;
    var chat = document.querySelector('script[src*="retune.so"]');
    var low = phone ? (chat ? 88 : 12) : 24;
    host.style.setProperty('--sp-bottom', Math.max(low, bar ? bar.offsetHeight + 14 : 0) + 'px');
  }

  function remove() {
    if (!host) return;
    host.remove();
    host = null;
  }
  function close() { remember(); remove(); }

  function show() {
    if (!allowed()) return;
    shownOn = location.pathname;
    host = document.createElement('div');
    host.id = 'show-peers-popup';
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML =
      '<style>' +
      '.c{position:fixed;left:24px;bottom:var(--sp-bottom,24px);z-index:998;width:348px;max-height:calc(100vh - var(--sp-bottom,24px) - 12px);overflow:auto;box-sizing:border-box;padding:20px 22px 22px;background:#0f1b2d;border:1px solid #2b3f5e;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.55);color:#f2f6fb;text-align:left;letter-spacing:normal;transition:bottom .3s ease;animation:in .45s cubic-bezier(.22,1,.36,1)}' +
      '@keyframes in{from{opacity:0;transform:translateY(28px)}}' +
      '.b{display:flex;align-items:center;gap:8px;font-size:16px;line-height:1.3;font-weight:700;margin:0 44px 14px 0}' +
      'svg{width:26px;height:26px}' +
      '.x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;border-radius:50%;background:none;color:#c3cfde;font:24px/1 sans-serif;cursor:pointer}' +
      '.x:hover{color:#fff}' +
      '.h{font-size:22px;line-height:1.25;font-weight:700;letter-spacing:-.01em;margin:0 0 8px}' +
      '.p{font-size:16px;line-height:1.5;font-weight:400;color:#c3cfde;margin:0 0 16px}' +
      '.a{display:block;text-align:center;background:#ff6b57;color:#0f1b2d;font-size:16px;line-height:1.3;font-weight:700;padding:13px 16px;border-radius:999px;text-decoration:none}' +
      '.a:hover{background:#ff8371}' +
      '.x:focus-visible,.a:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '@media(max-width:600px){.c{left:12px;right:12px;width:auto;padding:16px 18px 18px}.h{font-size:20px}}' +
      '@media(prefers-reduced-motion:reduce){.c{animation:none;transition:none}}' +
      '@media print{.c{display:none}}' +
      '</style>' +
      '<section class="c" aria-label="Show Peers, a free tool">' +
      '<div class="b"><svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#f2f6fb"><rect x="6" y="27" width="8" height="18" rx="4"/><rect x="18" y="19" width="8" height="34" rx="4"/><rect x="38" y="19" width="8" height="34" rx="4"/><rect x="50" y="27" width="8" height="18" rx="4"/></g><rect x="28" y="9" width="8" height="46" rx="4" fill="#ff6b57"/></svg>Show Peers</div>' +
      '<p class="h">See which brands sponsor shows like yours</p>' +
      '<p class="p">Type your show\'s name and get a list in about half a minute. Free. No card. No email.</p>' +
      '<a class="a" target="_blank" rel="noopener" href="' + URL_ + '">Find sponsors for my show</a>' +
      '<button class="x" type="button" aria-label="Close">&times;</button>' +
      '</section>';
    root.querySelector('.x').addEventListener('click', close);
    // wait a moment, so the browser follows the link before the card is gone
    root.querySelector('.a').addEventListener('click', function () { remember(); setTimeout(remove, 100); });
    document.body.appendChild(host);
    place();
  }

  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (mouse) {
    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget && e.clientY <= 0) show();
    });
  }
  window.addEventListener('scroll', function () {
    if (!mouse) {
      var room = document.documentElement.scrollHeight - window.innerHeight;
      if (room > 0 && window.scrollY / room >= SCROLL_PART) show();
    }
    // the bottom bar changes on the same scroll event, so look after it
    if (host) requestAnimationFrame(place);
  }, { passive: true });
  window.addEventListener('resize', place);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && host) close(); });
})();
