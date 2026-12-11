/* Show Peers pop-up (Samuel, 11 December 2026). One file for every page: loaded by both
   layouts and by the standalone pages in public/resources and public/toolkits.
   Computer: shows when the mouse leaves through the top of the window (on its way to close the tab).
   Phone and tablet: shows at 40% of the page, because there is no mouse to follow.
   Size (Samuel, 11 December 2026: the first corner card was too small to be seen): on a computer
   a big card in the middle that grows with the screen, over a darkened page; on a phone or
   tablet a panel over the bottom half, never the whole screen (Google ranks those pages lower).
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
  var chatOff = null; // hides the chat button, which would sit on top of our button
  var stops = null; // what Tab walks through while the big card is open
  var before = null; // where the keyboard was
  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var shownOn = null;

  function away() {
    try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < AWAY_MS; } catch (e) { return false; }
  }
  function remember() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* private mode */ }
  }
  // Someone typing to the chatbot is not interrupted.
  function chatting() {
    return [].some.call(document.querySelectorAll('iframe[src*="retune"]'), function (f) {
      var r = f.getBoundingClientRect();
      return r.height > 100 && r.width > 100 && r.top < window.innerHeight && getComputedStyle(f).visibility !== 'hidden';
    });
  }
  function allowed() {
    return !host && !away() && shownOn !== location.pathname && !SKIP.test(location.pathname) &&
      Date.now() - start >= MIN_MS && !document.querySelector('[aria-label="Cookie choice"]') && !chatting();
  }

  function remove() {
    if (!host) return;
    host.remove();
    host = null;
    chatOff.remove();
    if (before && before.focus) before.focus({ preventScroll: true });
    before = null;
    stops = null;
  }
  function close() { remember(); remove(); }

  function show() {
    if (!allowed()) return;
    shownOn = location.pathname;
    var panel = !mouse || window.innerWidth <= 600;
    host = document.createElement('div');
    host.id = 'show-peers-popup';
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML =
      '<style>' +
      '.o{position:fixed;inset:0;z-index:5000;display:grid;place-items:center;overflow:auto;padding:24px;box-sizing:border-box;background:rgba(4,8,15,.78);text-align:center;letter-spacing:normal;animation:fade .25s ease}' +
      '.c{position:relative;box-sizing:border-box;width:min(100%,clamp(640px,44vw,1120px));padding:clamp(44px,3.4vw,84px) clamp(40px,3.6vw,92px);background:#0f1b2d;border:1px solid #35507a;border-radius:28px;box-shadow:0 40px 120px rgba(0,0,0,.7);color:#f2f6fb;animation:in .4s cubic-bezier(.22,1,.36,1)}' +
      '@keyframes fade{from{opacity:0}}@keyframes in{from{opacity:0;transform:translateY(28px)}}@keyframes up{from{transform:translateY(100%)}}' +
      '.b{display:flex;align-items:center;justify-content:center;gap:12px;font-size:clamp(20px,1.2vw,30px);line-height:1.3;font-weight:700;margin:0 0 clamp(20px,1.5vw,36px)}' +
      'svg{width:clamp(36px,2.2vw,54px);height:auto}' +
      'button{border:0;background:none;color:#c3cfde;cursor:pointer;font-family:inherit}button:hover{color:#fff}' +
      '.x{position:absolute;top:12px;right:12px;width:56px;height:56px;border-radius:50%;font:36px/1 sans-serif}' +
      '.h{font-size:clamp(38px,2.9vw,72px);line-height:1.12;font-weight:800;letter-spacing:-.02em;margin:0 0 clamp(16px,1.2vw,28px);text-wrap:balance}' +
      '.p{font-size:clamp(19px,1.15vw,28px);line-height:1.5;font-weight:400;color:#c3cfde;margin:0 0 clamp(26px,2vw,46px);text-wrap:balance}' +
      '.a{display:block;background:#ff6b57;color:#0f1b2d;font-size:clamp(20px,1.3vw,32px);line-height:1.3;font-weight:700;padding:clamp(18px,1.2vw,30px);border-radius:999px;text-decoration:none}' +
      '.a:hover{background:#ff8371}' +
      '.n{margin-top:clamp(10px,.7vw,20px);padding:10px 16px;font-size:clamp(16px,.9vw,22px);text-decoration:underline;text-underline-offset:3px}' +
      '.c:focus{outline:none}button:focus-visible,.a:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
      // the panel: phones, tablets
      '.s{display:block;inset:auto 0 0;padding:0;background:none;max-height:75vh;max-height:75dvh;border-radius:24px 24px 0 0;border-top:2px solid #ff6b57;background:#0f1b2d;box-shadow:0 -20px 60px rgba(0,0,0,.55);animation:up .45s cubic-bezier(.22,1,.36,1)}' +
      '.s .c{width:auto;max-width:560px;margin:0 auto;padding:24px 22px calc(26px + env(safe-area-inset-bottom));border:0;border-radius:0;box-shadow:none;animation:none}' +
      '.s .b{margin-bottom:14px}.s .x{top:4px;right:4px}.s .h{font-size:31px;margin-bottom:12px}.s .p{font-size:18px;margin-bottom:20px}.s .n{display:none}' +
      '@media(prefers-reduced-motion:reduce){.o,.c{animation:none}}' +
      '@media print{.o{display:none}}' +
      '</style>' +
      '<div class="o' + (panel ? ' s' : '') + '"><section class="c" tabindex="-1" role="dialog"' + (panel ? '' : ' aria-modal="true"') + ' aria-label="Show Peers, a free tool">' +
      '<div class="b"><svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#f2f6fb"><rect x="6" y="27" width="8" height="18" rx="4"/><rect x="18" y="19" width="8" height="34" rx="4"/><rect x="38" y="19" width="8" height="34" rx="4"/><rect x="50" y="27" width="8" height="18" rx="4"/></g><rect x="28" y="9" width="8" height="46" rx="4" fill="#ff6b57"/></svg>Show Peers</div>' +
      '<p class="h">See which brands sponsor shows like yours</p>' +
      '<p class="p">Type your show\'s name and get a list in about half a minute. Free. No card. No email.</p>' +
      '<a class="a" target="_blank" rel="noopener" href="' + URL_ + '">Find sponsors for my show</a>' +
      '<button class="n" type="button">No thanks</button>' +
      '<button class="x" type="button" aria-label="Close">&times;</button>' +
      '</section></div>';
    root.querySelector('.x').addEventListener('click', close);
    root.querySelector('.n').addEventListener('click', close);
    if (!panel) root.querySelector('.o').addEventListener('click', function (e) { if (e.target === this) close(); });
    // wait a moment, so the browser follows the link before the card is gone
    root.querySelector('.a').addEventListener('click', function () { remember(); setTimeout(remove, 100); });
    chatOff = document.createElement('style');
    chatOff.textContent = '#retune-chat-button{display:none!important}';
    document.head.appendChild(chatOff);
    document.body.appendChild(host);
    if (panel) return;
    // the big card holds the keyboard until it is closed
    before = document.activeElement;
    stops = [root.querySelector('.a'), root.querySelector('.n'), root.querySelector('.x')];
    root.querySelector('.c').focus({ preventScroll: true });
  }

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
    if (host && SKIP.test(location.pathname)) remove();
  }, { passive: true });
  window.addEventListener('keydown', function (e) { 
    if (e.key === 'Escape' && host) close();
    if (e.key !== 'Tab' || !stops) return;
    e.preventDefault();
    var at = stops.indexOf(host.shadowRoot.activeElement);
    stops[e.shiftKey ? (at < 1 ? 2 : at - 1) : (at + 1) % 3].focus();
  });
})();
