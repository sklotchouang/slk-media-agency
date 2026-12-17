// The website chat (Iris). Replaced the re:tune widget on 16 December 2026, because
// re:tune needs a working OpenAI key on every message. Samuel chose Claude Sonnet 5.5
// and a hard spend cap of $10 a month.
//
// Every message:
//   1. books a 5 cent reserve in the database BEFORE the paid call (site_chat_reserve),
//      which refuses when the month would pass the cap or the visitor passed today's limit;
//   2. calls Claude with the prompt built from docs/chatbot (lib/siteChatPrompt.js);
//   3. swaps the reserve for the real cost (site_chat_settle). A failed call settles at 0.
//   4. saves the whole thread (Samuel, 17 December 2026; Rule 251 in the sales system)
//      through site_chat_log, so he can read it on the sales system's Website chats page.
//      A thread is "hot" when the visitor leaves an email or asks about price or booking;
//      the sales system alerts once per hot thread and deletes threads after 90 days.
//      Saving never blocks or changes the reply: a failed save is only logged.
// The keys live in Vercel's settings (ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_KEY,
// SITE_CHAT_MONTHLY_CAP_USD) and never reach the browser.
import Anthropic from '@anthropic-ai/sdk';
import { createHmac } from 'node:crypto';
import { SYSTEM_PROMPT } from '../../../lib/siteChatPrompt.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MODEL = 'claude-sonnet-5-5';
// Claude Sonnet 5.5 prices, USD per token (input, output, cache read, 5 minute cache write).
const PRICE = { in: 2 / 1e6, out: 10 / 1e6, cacheRead: 0.1 / 1e6, cacheWrite: 2.5 / 1e6 };
const RESERVE_USD = 0.05; // above the worst single message (about 3 to 4 cents)
const DAILY_PER_VISITOR = 30;
const MAX_TURNS = 8; // visitor messages per conversation
const MAX_CHARS = 1000;
const MAX_TOKENS = 600;

const BOOK = 'https://link.slkmediaagency.com/strmeet';
const FALLBACK = {
  cap: `Our chat is taking a break right now. You can book a short call with the team here and we'll answer everything: ${BOOK}`,
  visitor: `You've reached today's chat limit. For anything else, book a short call with the team here: ${BOOK}`,
  turns: `That's as far as this chat goes. To keep talking, book a short call with the team here: ${BOOK}`,
  error: `Sorry, something went wrong on our side. Please try again in a moment, or book a short call with the team here: ${BOOK}`,
};

const ALLOWED_ORIGINS = /^https:\/\/(www\.)?slkmediaagency\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const reply = (text, status = 200) => Response.json({ reply: text }, { status });

async function rpc(name, args) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`${name} answered ${res.status}`);
  const t = await res.text();
  return t ? JSON.parse(t) : null;
}

function cleanMessages(raw) {
  if (!Array.isArray(raw) || !raw.length) return null;
  const msgs = raw.slice(-2 * MAX_TURNS).map((m) => ({
    role: m && m.role === 'assistant' ? 'assistant' : 'user',
    content: typeof m?.content === 'string' ? m.content.trim().slice(0, MAX_CHARS) : '',
  }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  // Claude needs strictly alternating turns: merge any two in a row from the same side.
  const out = [];
  for (const m of msgs) {
    if (!m.content) continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += `\n\n${m.content}`;
    else out.push({ ...m });
  }
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const HOT = {
  email: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
  price: /\b(price|prices|pricing|cost|costs|how much|fee|fees|budget|quote|rates?|packages?)\b|\$\s?\d/i,
  booking: /\b(book|booking|call|meeting|demo|schedule|calendar|sign up|get started|talk to (someone|a person|the team|you))\b/i,
};

// The thread as the visitor's tab holds it, plus the reply just given. Times come from
// the tab; a missing or odd one is stored as null rather than guessed.
function transcript(raw, replyText) {
  const list = (Array.isArray(raw) ? raw : []).slice(-4 * MAX_TURNS).map((m) => ({
    role: m && m.role === 'assistant' ? 'assistant' : 'user',
    content: typeof m?.content === 'string' ? m.content.trim().slice(0, MAX_CHARS) : '',
    at: typeof m?.at === 'string' && ISO_RE.test(m.at) ? m.at : null,
  }));
  list.push({ role: 'assistant', content: replyText, at: new Date().toISOString() });
  return list.filter((m) => m.content);
}

function hotReasons(thread) {
  const said = thread.filter((m) => m.role === 'user').map((m) => m.content).join('\n');
  return Object.keys(HOT).filter((k) => HOT[k].test(said));
}

async function logChat(convId, ipHash, page, raw, replyText) {
  if (!convId) return;
  try {
    const thread = transcript(raw, replyText);
    const reasons = hotReasons(thread);
    await rpc('site_chat_log', {
      p_id: convId,
      p_ip_hash: ipHash,
      p_page: page,
      p_messages: thread,
      p_visitor_turns: thread.filter((m) => m.role === 'user').length,
      p_hot: reasons.length > 0,
      p_reasons: reasons,
    });
  } catch (e) {
    console.error('site chat: save failed', e.message);
  }
}

export async function POST(req) {
  const origin = req.headers.get('origin');
  if (origin && !ALLOWED_ORIGINS.test(origin)) return reply('Not allowed.', 403);

  let body;
  try {
    body = await req.json();
  } catch {
    return reply('Bad request.', 400);
  }
  const messages = cleanMessages(body?.messages);
  if (!messages) return reply('Bad request.', 400);

  if (!process.env.ANTHROPIC_API_KEY || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
    return reply(FALLBACK.error, 503);
  }

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const ipHash = createHmac('sha256', process.env.SUPABASE_SERVICE_KEY).update(`site-chat:${ip}`).digest('hex').slice(0, 32);
  const cap = Number(process.env.SITE_CHAT_MONTHLY_CAP_USD) || 10;
  const convId = typeof body?.conversationId === 'string' && UUID_RE.test(body.conversationId) ? body.conversationId : null;
  const page = typeof body?.page === 'string' ? body.page.slice(0, 300) : null;
  // Every answer the visitor sees after this point is saved with the thread, refusals too:
  // a visitor told "book a call" may still have left an email worth an alert.
  const finish = async (text, status = 200) => {
    await logChat(convId, ipHash, page, body.messages, text);
    return reply(text, status);
  };

  // Count the visitor's turns on the WHOLE thread the tab sent. cleanMessages keeps only the
  // last 2 * MAX_TURNS messages, so counting after it could never pass MAX_TURNS and the
  // limit never fired (found 17 December 2026).
  const visitorTurns = body.messages.filter((m) => m && m.role !== 'assistant').length;
  if (visitorTurns > MAX_TURNS) return finish(FALLBACK.turns);

  let verdict;
  try {
    verdict = await rpc('site_chat_reserve', { p_ip_hash: ipHash, p_cap: cap, p_reserve: RESERVE_USD, p_daily: DAILY_PER_VISITOR });
  } catch (e) {
    // No counter, no paid call: the cap must hold even when the database is down.
    console.error('site chat: reserve failed', e.message);
    return finish(FALLBACK.error, 503);
  }
  if (verdict !== 'ok') return finish(FALLBACK[verdict] || FALLBACK.cap);

  let actual = 0;
  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 45000 });
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      thinking: { type: 'between_tools' },
      output_config: { effort: 'low' },
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages,
    });
    const u = res.usage || {};
    actual =
      (u.input_tokens || 0) * PRICE.in +
      (u.output_tokens || 0) * PRICE.out +
      (u.cache_read_input_tokens || 0) * PRICE.cacheRead +
      (u.cache_creation_input_tokens || 0) * PRICE.cacheWrite;

    if (res.stop_reason === 'refusal') return finish(FALLBACK.error);
    const text = (res.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('')
      .replace(/[\u2013\u2014]/g, ',')
      .trim();
    return finish(text || FALLBACK.error);
  } catch (e) {
    console.error('site chat: Claude call failed', e?.status || '', e?.message || e);
    return finish(FALLBACK.error, 502);
  } finally {
    try {
      await rpc('site_chat_settle', { p_reserve: RESERVE_USD, p_actual: Number(actual.toFixed(6)) });
    } catch (e) {
      // The reserve stays booked, which errs on the side of spending less.
      console.error('site chat: settle failed', e.message);
    }
  }
}
