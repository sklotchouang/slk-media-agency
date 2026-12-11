import Link from 'next/link';
import { buyLink, BOOK_URL, CONTACT_EMAIL } from '../../../lib/checkout';

// /one-episode: the $197 first step, a test (Samuel, 11 December 2026). One episode, five finished clips, paid once.
// Not in the menu, not in the sitemap, not indexed: only people in the test get this link, in their price reply
// (production system Rule 244). Remove this page when the test ends without passing. Plans and /pricing are unchanged.
// Never call it a trial, and never add a guarantee or a results promise.

export const metadata = {
  title: 'One episode, five clips | SLK Media Agency',
  description: 'Send us one episode and get five finished clips back, with a thumbnail and caption for each. $197, paid once.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/one-episode' },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a0a0b' };

// The episode drawn as a waveform. Fixed numbers, so the server and the browser draw the same bars.
const BARS = 150;
const CUTS = [[9, 17], [37, 44], [66, 75], [97, 104], [128, 137]];
const height = (i) => 14 + Math.abs(Math.sin(i * 0.71) * 26 + Math.sin(i * 0.23 + 1) * 20 + Math.sin(i * 1.9) * 14);
const CLIPS = [1, 2, 3, 4, 5];

const GET = [
  ['Five clips', 'An editor listens to the whole episode and picks the moments.'],
  ['A thumbnail for each', 'Designed for that clip.'],
  ['Words to post with it', 'A caption, hashtags and a call to action for every clip.'],
  ['One round of changes', 'Tell us what to fix and we fix it.'],
  ['Files you own', 'Ready for you to post wherever you like.'],
];

export default function OneEpisodePage() {
  const buy = buyLink('oneEpisode');
  const button = (
    <a className="oe-buy" href={buy.href}>{buy.checkout ? 'Order for $197' : 'Book a call to order'}</a>
  );
  return (
    <>
      <nav className="navbar">
        <div className="container">
          <div className="logo">
            <Link href="/" aria-label="SLK Media Agency, home"><img src="/images/logo-nav.webp" alt="SLK Media Agency" className="logo-image" width={120} height={45} /></Link>
          </div>
          <button className="menu-toggle" type="button" aria-label="Toggle navigation menu" aria-controls="primary-nav" aria-expanded="false">
            <span></span>
            <span></span>
            <span></span>
          </button>
          <ul className="nav-menu" id="primary-nav">
            <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
          </ul>
        </div>
      </nav>
    <main className="oe">
      <style>{CSS}</style>

      <section className="oe-hero">
        <h1>Send us one episode. Get five finished clips back.</h1>
        <p className="oe-lead">$197, paid once. There is no monthly plan and nothing renews.</p>
        <div className="oe-actions">
          {button}
          <a className="oe-call" href={BOOK_URL}>Talk to Samuel first</a>
        </div>
      </section>

      <section className="oe-strip" aria-label="One episode becomes five clips">
        <svg viewBox={`0 0 ${BARS * 8} 150`} preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: BARS }, (_, i) => {
            const h = height(i);
            const on = CUTS.some(([a, b]) => i >= a && i <= b);
            return <rect key={i} x={i * 8} y={75 - h} width="4" height={h * 2} className={on ? 'on' : ''} />;
          })}
        </svg>
        <div className="oe-clips">
          {CLIPS.map((n) => (
            <img key={n} src={`/one-episode/clip-${n}.webp`} alt="" width="400" height="711" loading="lazy" />
          ))}
        </div>
        <p className="oe-note">Clips we made for our clients&apos; shows. <a href="/portfolio">See more in the portfolio</a></p>
      </section>

      <section className="oe-two">
        <div>
          <h2>What you get</h2>
          <dl>
            {GET.map(([a, b]) => (
              <div key={a}><dt>{a}</dt><dd>{b}</dd></div>
            ))}
          </dl>
        </div>
        <div>
          <h2>How it works</h2>
          <ol>
            <li>Pay online. No call needed.</li>
            <li>Reply to our message with the link to your episode, or email it to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Audio only works too.</li>
            <li>Your five clips arrive within 5 business days of us getting the episode.</li>
          </ol>
          {button}
        </div>
      </section>

      <section className="oe-after">
        <h2>If you want more after that</h2>
        <p>Our monthly plans start at $597 a month, and with those we post everything for you. Start one within 30 days and your $197 comes off the first month. If you don&apos;t, you owe nothing more. <a href="/pricing">See the monthly plans</a></p>
      </section>
    </main>
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-contact">
              <div className="contact-item">
                <i className="fas fa-envelope" aria-hidden="true"></i>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </div>
              <div className="contact-item">
                <i className="fas fa-building"></i>
                <span>KVK-nummer: 95218300</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-receipt"></i>
                <span>BTW-id/VAT: NL002482361B58</span>
              </div>
            </div>
            <div className="footer-legal">
              <Link href="/terms-and-conditions" className="legal-link">Terms and Conditions</Link>
              <span className="separator">|</span>
              <Link href="/privacy-policy" className="legal-link">Privacy Policy</Link>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© Copyright 2026 SLK Media Agency</p>
          </div>
        </div>
      </footer>
    </>
  );
}

const CSS = `
.oe{max-width:1120px;margin:0 auto;padding:clamp(120px,16vh,170px) 24px 96px;color:#f5f6f8}
.oe section{padding:0;max-width:none;min-height:0;background:none}
.oe h1{font-size:clamp(2.3rem,5.6vw,4.2rem);line-height:1.04;letter-spacing:-.03em;font-weight:700;max-width:15ch;margin:0;text-align:left;text-wrap:balance}
.oe h2{font-size:1.5rem;letter-spacing:-.015em;font-weight:650;margin:0 0 22px;text-align:left}
.oe-lead{font-size:1.2rem;line-height:1.55;color:#b7bec9;max-width:46ch;margin:22px 0 0}
.oe-actions{display:flex;flex-wrap:wrap;align-items:center;gap:14px 26px;margin-top:32px}
.oe-buy{display:inline-block;background:#4cb2f0;color:#071019;font-weight:700;font-size:1.06rem;padding:16px 28px;border-radius:12px;text-decoration:none;transition:background .2s}
.oe-buy:hover{background:#7cc6f5}
.oe a:focus-visible{outline:3px solid #f5f6f8;outline-offset:3px}
.oe-call,.oe p a,.oe li a{color:#7cc6f5;text-decoration:underline;text-underline-offset:4px}
.oe section.oe-strip{margin:clamp(56px,9vh,88px) 0 0}
.oe-strip svg{display:block;width:100%;height:clamp(70px,11vw,130px)}
.oe-strip rect{fill:#2b323d}
.oe-strip rect.on{fill:#4cb2f0}
.oe-clips{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(8px,2vw,24px);margin-top:20px}
.oe-clips img{display:block;width:100%;height:auto;aspect-ratio:9/16;object-fit:cover;border-radius:10px}
.oe-note{color:#98a1ae;font-size:.96rem;margin:18px 0 0}
.oe section.oe-two{display:grid;grid-template-columns:1.15fr 1fr;gap:clamp(40px,7vw,96px);margin-top:clamp(72px,11vh,112px)}
.oe dl{margin:0}
.oe dl div{padding:14px 0;border-top:1px solid #242a33}
.oe dt{font-weight:650}
.oe dd{margin:4px 0 0;color:#b7bec9;line-height:1.55}
.oe ol{margin:0 0 30px;padding-left:1.3em;color:#b7bec9;line-height:1.6}
.oe li{padding:0 0 14px 6px;overflow-wrap:anywhere}
.oe li::marker{color:#f5f6f8;font-weight:700}
.oe section.oe-after{margin-top:clamp(64px,10vh,100px);background:#12161c;border-radius:16px;padding:clamp(26px,4vw,44px)}
.oe-after h2{margin-bottom:12px}
.oe-after p{color:#b7bec9;line-height:1.65;max-width:68ch;margin:0}
@media(max-width:760px){.oe section.oe-two{grid-template-columns:1fr}.oe-clips{grid-template-columns:repeat(5,38vw);overflow-x:auto;padding-bottom:8px}}
`;
