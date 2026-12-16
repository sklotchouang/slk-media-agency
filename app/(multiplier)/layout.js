import SiteBehaviors from '../../components/SiteBehaviors';
import MotionLayer from '../../components/MotionLayer';
import CookieConsent from '../../components/CookieConsent';
import SiteChat from '../../components/SiteChat';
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
        {/* Website chat (Iris), our own since 16 Dec 2026. See OVERVIEW.md section 12. */}
        <SiteChat />
      </body>
    </html>
  );
}
