'use client';

// The website chat box (Iris). Replaced the re:tune widget on 16 December 2026.
// Talks to app/api/chat/route.js. The conversation lives in this tab's
// sessionStorage, so it survives moving between pages but not closing the tab.
// While the box is open, <body data-site-chat="open"> is set: public/show-peers-popup.js
// reads it so its pop-up never lands on top of a visitor who is chatting.
import { useEffect, useRef, useState } from 'react';

const GREETING =
  "Hi, I'm Iris, SLK Media Agency's assistant. Ask me anything about our services, pricing or how it works.";
const STORE = 'slk-site-chat-v1';
// One random id per conversation (per browser tab). The server saves the thread under it
// (Rule 251 in the sales system), so Samuel can read it on the Website chats page.
const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => ((Math.random() * 16) | 0).toString(16));
const URL_RE = /(https?:\/\/[^\s<>"')]+)/g;

function Linked({ text }) {
  const parts = text.split(URL_RE);
  return parts.map((p, i) => {
    if (i % 2 === 0) return p;
    const trail = p.match(/[.,;:!?]+$/);
    const href = trail ? p.slice(0, -trail[0].length) : p;
    return (
      <span key={i}>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {href.replace(/^https?:\/\//, '')}
        </a>
        {trail ? trail[0] : ''}
      </span>
    );
  });
}

export default function SiteChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [convId, setConvId] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    let id = null;
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || 'null');
      if (saved && Array.isArray(saved.msgs)) {
        setMsgs(saved.msgs);
        setOpen(!!saved.open);
        if (typeof saved.id === 'string') id = saved.id;
      }
    } catch {}
    setConvId(id || newId());
  }, []);

  useEffect(() => {
    if (!convId) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ msgs, open, id: convId }));
    } catch {}
    if (open) document.body.dataset.siteChat = 'open';
    else delete document.body.dataset.siteChat;
  }, [msgs, open, convId]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [msgs, busy, open]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  async function send(e) {
    if (e) e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    const next = [...msgs, { role: 'user', content: text.slice(0, 1000), at: new Date().toISOString() }];
    setMsgs(next);
    setDraft('');
    setBusy(true);
    let answer;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, conversationId: convId, page: window.location.pathname }),
      });
      const data = await res.json().catch(() => null);
      answer = (data && data.reply) || null;
    } catch {}
    setMsgs([
      ...next,
      {
        role: 'assistant',
        at: new Date().toISOString(),
        content:
          answer ||
          'Sorry, something went wrong. Please try again, or book a short call here: https://link.slkmediaagency.com/strmeet',
      },
    ]);
    setBusy(false);
  }

  function onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) send(e);
  }

  return (
    <>
      <style>{CSS}</style>
      {!open && (
        <button
          id="slk-chat-launcher"
          type="button"
          aria-label="Chat with Iris, SLK Media Agency's assistant"
          onClick={() => setOpen(true)}
        >
          <img src="/chat/launcher.png" alt="" width="60" height="60" />
        </button>
      )}
      {open && (
        <section id="slk-chat" role="dialog" aria-label="Chat with Iris">
          <div className="slkc-head">
            <img src="/chat/iris.webp" alt="" width="40" height="40" />
            <div className="slkc-who">
              <strong>Iris</strong>
              <span>SLK Media Agency</span>
            </div>
            <button type="button" className="slkc-close" aria-label="Close chat" onClick={() => setOpen(false)}>
              ×
            </button>
          </div>
          <div className="slkc-list" ref={listRef} aria-live="polite">
            <div className="slkc-msg slkc-bot">{GREETING}</div>
            {msgs.map((m, i) => (
              <div key={i} className={`slkc-msg ${m.role === 'user' ? 'slkc-me' : 'slkc-bot'}`}>
                <Linked text={m.content} />
              </div>
            ))}
            {busy && (
              <div className="slkc-msg slkc-bot slkc-typing" aria-label="Iris is typing">
                <i />
                <i />
                <i />
              </div>
            )}
          </div>
          <form className="slkc-form" onSubmit={send}>
            <textarea
              ref={inputRef}
              rows={1}
              value={draft}
              maxLength={1000}
              placeholder="Ask about services, pricing or processes."
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKey}
              aria-label="Your message"
            />
            <button type="submit" disabled={busy || !draft.trim()} aria-label="Send">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" />
              </svg>
            </button>
          </form>
          <p className="slkc-foot">
            Answers are written by AI and may be wrong. Chats are saved to help us reply.{' '}
            <a href="/privacy-policy" target="_blank" rel="noopener">
              Privacy policy
            </a>
          </p>
        </section>
      )}
    </>
  );
}

const CSS = `
#slk-chat-launcher{position:fixed;right:20px;bottom:20px;z-index:2147483000;width:60px;height:60px;padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35);transition:transform .2s ease}
#slk-chat-launcher:hover{transform:scale(1.06)}
#slk-chat-launcher img{display:block;width:60px;height:60px;border-radius:50%}
#slk-chat{position:fixed;padding:0;margin:0;right:20px;bottom:20px;z-index:2147483000;width:370px;height:min(580px,calc(100dvh - 40px));display:flex;flex-direction:column;background:#fff;color:#14171c;border-radius:16px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.4);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#slk-chat .slkc-head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#4cb2f0;color:#fff}
#slk-chat .slkc-head img{border-radius:50%;background:#fff;object-fit:cover}
#slk-chat .slkc-who{display:flex;flex-direction:column;flex:1;line-height:1.2}
#slk-chat .slkc-who strong{font-size:16px}
#slk-chat .slkc-who span{font-size:12px;opacity:.9}
#slk-chat .slkc-close{background:none;border:0;color:#fff;font-size:26px;line-height:1;cursor:pointer;padding:2px 6px}
#slk-chat .slkc-list{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:#f5f7fa}
#slk-chat .slkc-msg{max-width:85%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}
#slk-chat .slkc-bot{align-self:flex-start;background:#fff;border:1px solid #e3e8ef;border-bottom-left-radius:4px}
#slk-chat .slkc-me{align-self:flex-end;background:#4cb2f0;color:#fff;border-bottom-right-radius:4px}
#slk-chat .slkc-msg a{color:#1677c4;text-decoration:underline;word-break:break-all}
#slk-chat .slkc-me a{color:#fff}
#slk-chat .slkc-typing{display:flex;gap:4px;padding:12px}
#slk-chat .slkc-typing i{width:7px;height:7px;border-radius:50%;background:#9aa6b2;animation:slkc 1s infinite ease-in-out}
#slk-chat .slkc-typing i:nth-child(2){animation-delay:.15s}
#slk-chat .slkc-typing i:nth-child(3){animation-delay:.3s}
@keyframes slkc{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
#slk-chat .slkc-form{display:flex;gap:8px;padding:10px;border-top:1px solid #e3e8ef;background:#fff}
#slk-chat textarea{flex:1;resize:none;border:1px solid #d5dce5;border-radius:10px;padding:9px 11px;font:inherit;color:inherit;max-height:110px;outline:none}
#slk-chat textarea:focus{border-color:#4cb2f0}
#slk-chat .slkc-form button{width:40px;border:0;border-radius:10px;background:#4cb2f0;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
#slk-chat .slkc-form button:disabled{opacity:.45;cursor:default}
#slk-chat .slkc-foot{margin:0;padding:0 10px 8px;background:#fff;font-size:11px;color:#7b8794;text-align:center}
#slk-chat .slkc-foot a{color:#2b7fb8;text-decoration:underline}
@media (max-width:480px){#slk-chat{right:0;bottom:0;width:100%;height:100dvh;border-radius:0}}
`;
