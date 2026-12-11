import Link from 'next/link';
import ClipSoundToggles from '../../../components/ClipSoundToggles';
import { SOUND_BUTTON } from '../../../components/soundButton';
import { buyLink, BOOK_URL, CONTACT_EMAIL } from '../../../lib/checkout';

// /one-episode: the $197 first step, a test (Samuel, 11 December 2026). One episode, five finished clips, paid once.
// Not in the menu, not in the sitemap, not indexed: only people in the test get this link, in their price reply
// (production system Rule 244). Remove this page when the test ends without passing. Plans and /pricing are unchanged.
// 11 Dec 2026, later (Samuel): editing only. No thumbnails, no written captions or hashtags, nothing else. The drawn
// waveform and stills were replaced by three finished client clips that play on the page.
// Never call it a trial, and never add a guarantee or a results promise.

export const metadata = {
  title: 'One episode, five clips | SLK Media Agency',
  description: 'Send us one episode and get five edited clips back. $197, paid once.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/one-episode' },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a0a0b' };

// Finished clips, one per show. Same files and covers as the case studies.
const CLIPS = [
  { src: '/success/Top performing content/brian 2.mp4', cover: 'brian-burton-clip-2', show: 'Waste No Day Podcast' },
  { src: '/success/Top performing content/steve 3.mp4', cover: 'steve-garrett-clip-3', show: 'Corvette Today Podcast' },
  { src: '/success/Top performing content/conjure queen 3.mp4', cover: 'conjure-queen-clip-3', show: 'Conjure Queen' },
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
        <h1>Send us one episode. Get five edited clips back.</h1>
        <p className="oe-lead">$197, paid once. There is no monthly plan and nothing renews.</p>
        <div className="oe-actions">
          {button}
          <a className="oe-call" href={BOOK_URL}>Talk to Samuel first</a>
        </div>
      </section>

      <section className="oe-work">
        <h2>Clips we edited for other shows</h2>
        <div className="oe-clips">
          {CLIPS.map((c) => (
            <figure key={c.cover}>
              <div
                className="oe-video"
                data-sound-card
                dangerouslySetInnerHTML={{
                  __html: `<video muted loop playsinline preload="none" poster="/success/covers/${c.cover}.webp" data-autoplay aria-label="Edited clip for ${c.show}"><source src="${encodeURI(c.src)}" type="video/mp4"></video>${SOUND_BUTTON}`,
                }}
              />
              <figcaption>{c.show}</figcaption>
            </figure>
          ))}
        </div>
        <ClipSoundToggles />
      </section>

      <section className="oe-how">
        <h2>How it works</h2>
        <ol>
          <li>Pay online. No call needed.</li>
          <li>Reply to our message with the link to your episode, or email it to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</li>
          <li>We pick the five best moments and edit them. You get the five video files within 5 business days of us getting the episode.</li>
        </ol>
        <p className="oe-only">This is editing only. Thumbnails, written posts and posting are not included. The clips are yours to use wherever you like.</p>
        {button}
      </section>

      <section className="oe-after">
        <h2>If you want more after that</h2>
        <p>Our monthly plans start at $597 a month, and with those we also make the thumbnails, write the posts and post everything for you. Start one within 30 days and your $197 comes off the first month. If you don&apos;t, you owe nothing more. <a href="/pricing">See the monthly plans</a></p>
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
.oe section.oe-work{margin-top:clamp(64px,10vh,104px)}
.oe-clips{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.4vw,30px)}
.oe-clips figure{margin:0}
.oe-video{position:relative;border-radius:14px;overflow:hidden;background:#12161c;aspect-ratio:9/16}
.oe-video video{display:block;width:100%;height:100%;object-fit:cover}
.oe-clips figcaption{color:#b7bec9;margin-top:12px}
.oe section.oe-how{margin-top:clamp(72px,11vh,112px);max-width:720px}
.oe ol{margin:0 0 18px;padding-left:1.3em;color:#b7bec9;line-height:1.6}
.oe li{padding:0 0 14px 6px;overflow-wrap:anywhere}
.oe li::marker{color:#f5f6f8;font-weight:700}
.oe-only{color:#f5f6f8;line-height:1.6;margin:0 0 30px}
.oe section.oe-after{margin-top:clamp(64px,10vh,100px);background:#12161c;border-radius:16px;padding:clamp(26px,4vw,44px)}
.oe-after h2{margin-bottom:12px}
.oe-after p{color:#b7bec9;line-height:1.65;max-width:68ch;margin:0}
@media(max-width:760px){.oe-clips{grid-template-columns:repeat(3,68vw);overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:10px}.oe-clips figure{scroll-snap-align:start}}
`;
