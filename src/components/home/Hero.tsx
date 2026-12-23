import type { ReactNode } from 'react';
import { Icon } from './Art';
import DownloadLink from './DownloadLink';

/** Each phone is a drawn frame with the app screen skewed flat underneath it. */
const PHONES = [
  {
    cls: 'rear', shot: '/images/home/app-stats.webp', frame: '/images/home/phone-rear.svg',
    alt: 'Endorfin app Stats screen: 125 km in December, average pace 6:26 per km, a weekly distance chart and personal bests',
    w: 323, h: 645.9, radius: '46px / 43px', matrix: 'matrix(1, 0.15309, 0.38972, 1, 29.49208, 319.62948)',
  },
  {
    cls: 'front', shot: '/images/home/app-home.webp', frame: '/images/home/phone-front.svg',
    alt: 'Endorfin app Home screen: 20 km run this week against a 50 km goal, a finished 80K December Challenge with 500 runics earned, and upcoming races in Mumbai',
    w: 325.5, h: 628.3, radius: '46px / 42px', matrix: 'matrix(1, -0.08779, -0.4658, 1, 623.66259, 51.34242)',
  },
];

function Phone({ cls, shot, frame, alt, w, h, radius, matrix }: (typeof PHONES)[number]) {
  const face = { width: w, height: h, borderRadius: radius, transform: `${matrix} translate(0px, 4.6px)` };
  return (
    <div className={`ph ph-${cls}`}>
      <div className={`ph ph-${cls}-f`}>
        <div className="ph-face" aria-hidden="true" style={{ ...face, height: h + 6, transform: `${matrix} translate(0px, -2px)` }} />
        <img className="ph-face" src={shot} alt={alt} width={660} height={1434} fetchPriority="high" style={face} />
        <div className="ph-face ph-shine" aria-hidden="true" style={face}><div className={`ph-glint ph-glint-${cls}`} /></div>
        <img className="ph-frame" src={frame} alt="" width={1010} height={1064} />
      </div>
    </div>
  );
}

function Stat({ n, plus, children }: { n: string; plus?: boolean; children: ReactNode }) {
  return (
    <li>
      <span className="stat-n">{n}{plus && <b>+</b>}</span>
      {children}
    </li>
  );
}

export default function Hero({ clubs, races }: { clubs: number; races: number }) {
  return (
    <section id="top" className="wrap hero">
      <h1 className="hero-h">India’s Running{' '}<br /><span>SuperApp</span></h1>
      <div className="hero-g">
        <div className="hero-l">
          <p>
            Endorfin is the home for India’s runners.{' '}
            <strong>Races, clubs, coaches, challenges and rewards, working together.</strong>
          </p>
          <DownloadLink className="btn btn-lg"><Icon name="download" size={20} weight={2.2} />Download app</DownloadLink>
        </div>
        <div className="stage">
          <div className="stage-in">{PHONES.map((p) => <Phone key={p.cls} {...p} />)}</div>
        </div>
        <ul className="hero-r">
          <Stat n="5,000" plus>runners</Stat>
          <Stat n="₹25,000" plus>paid out in challenges</Stat>
          {clubs > 0 && <Stat n={String(clubs)} plus>run clubs listed</Stat>}
          {races > 0 && <Stat n={String(races)} plus>events listed</Stat>}
        </ul>
      </div>
    </section>
  );
}
