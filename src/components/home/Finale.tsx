import { QRCodeSVG } from 'qrcode.react';
import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/store-links';
import { WeekScreen } from './AppScreens';
import { Coin, Face, Vest } from './Art';

const STORES = [
  { name: 'App Store', href: APP_STORE_URL, logo: 'M12.152 6.896c-.948 0-2.415-1.078-3.960-1.040-2.040.027-3.910 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.090 1.013 1.454 2.208 3.090 3.792 3.039 1.520-.065 2.090-.987 3.935-.987 1.831 0 2.350.987 3.960.948 1.637-.026 2.676-1.480 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.220-4.857-.026-3.040 2.480-4.494 2.597-4.559-1.429-2.090-3.623-2.324-4.390-2.376-2-.156-3.675 1.090-4.610 1.090zM15.530 3.830c.843-1.012 1.400-2.427 1.245-3.830-1.207.052-2.662.805-3.532 1.818-.780.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701' },
  { name: 'Google Play', href: PLAY_STORE_URL, logo: 'M5 3.600c0-1 1-1.600 1.900-1.100l14 8.300c.9.500.9 1.800 0 2.400l-14 8.300c-.9.500-1.900-.1-1.900-1.100z' },
];

export default function Finale() {
  return (
    // other pages link to /#download
    <section id="download" className="wrap fin-sec">
      <div className="fin">
        <svg className="fin-lanes" viewBox="0 0 1500 560" fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="4" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx="750" cy="620" rx={330 + 110 * i} ry={180 + 78 * i} />)}
        </svg>
        <h2 className="fin-h">See you at the start line.</h2>
        <p className="fin-sub">Get Endorfin free on iPhone and Android.</p>
        <div className="fin-get">
          {STORES.map((s) => (
            <a key={s.name} className="fin-btn" href={s.href} target="_blank" rel="noopener noreferrer">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={s.logo} /></svg>
              {s.name}
            </a>
          ))}
        </div>
        <div className="fin-stage" aria-hidden="true">
          <div className="px-ph"><WeekScreen /></div>
          <div className="fin-s fin-bib"><div>21K</div><span>Race day</span></div>
          <div className="fin-s fin-vest"><Vest trim="#1F5BFF" icon="bolt" /></div>
          <div className="fin-s fin-hype"><Face who="priya" size={44} /><span>Priya hyped up<br />your run</span></div>
          <div className="fin-s fin-coin"><Coin /></div>
        </div>
        <div className="fin-qr">
          {/* /get sends each phone to its own store */}
          <QRCodeSVG value="https://www.endorfin.run/get?src=landing" size={116} level="M" fgColor="#121515" title="Scan to get the Endorfin app" />
          <span>Scan to download</span>
        </div>
      </div>
    </section>
  );
}
