import SiteBehaviors from '../../components/SiteBehaviors';
import MotionLayer from '../../components/MotionLayer';
import CookieConsent from '../../components/CookieConsent';
import cssAssets from '../../components/cssAssets.json';
import { fontClassNames } from '../../components/fonts';

export const metadata = {
  metadataBase: new URL('https://slkmediaagency.com'),
  applicationName: 'SLK Media Agency',
  icons: {
    icon: [
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: '/favicon/favicon.ico',
    apple: [{ url: '/favicon/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: '/favicon/site.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'SLK Media Agency',
    statusBarStyle: 'black',
  },
  other: {
    'msapplication-TileColor': '#0a0a0b',
    'msapplication-config': '/favicon/browserconfig.xml',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0a0b',
};

export default function MultiplierLayout({ children }) {
  return (
    <html lang="en" className={fontClassNames}>
      <head>
        {/* podcast-multiplier-styles.css, premium.css and the icons, joined by scripts/build-css.mjs */}
        <link rel="stylesheet" href={cssAssets.multiplier} />
      </head>
      <body>
        {children}
        <SiteBehaviors />
        <MotionLayer />
        <CookieConsent />
        {/* Show Peers pop-up. Off switch, timing and skipped pages live in the file itself. */}
        <script src="/show-peers-popup.js" async />
        {/* re:tune chat widget. See OVERVIEW.md section 12 before changing this line.
            Plain async tag on purpose, not next/script: re:tune reads its own chat id
            from document.currentScript.src, which is null when a script is injected
            dynamically. async, not defer (20 Oct 2026): a deferred script holds back
            DOMContentLoaded, so when retune.so stalls the whole page hangs and a
            /pricing#build link never reaches the calculator. Remove this line to take
            the chatbot off the site. */}
        <script
          src="https://retune.so/api/script/chat.js?id=11f1a60b-aefa-d040-a8a7-3b547bcdc15e"
          async
        />
      </body>
    </html>
  );
}
