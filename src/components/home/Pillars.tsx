'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { FindScreens, TrainScreens, WinScreens } from './AppScreens';
import { Icon, type IconName } from './Art';

interface Feature { label: string; desc: string; tint: string; done: string; icon: IconName }

const PILLARS: { id: string; label: string; title: string; Screens: () => React.JSX.Element; items: Feature[] }[] = [
  {
    id: 'find', label: 'Find', title: 'Find your next start line, and the people to run it with.', Screens: FindScreens,
    items: [
      { label: 'Races', desc: 'See every race near you and sign up in one tap.', tint: 'var(--ef-coral)', done: 'You’re registered', icon: 'flag' },
      { label: 'Run clubs', desc: 'Find a club that matches your pace and your city.', tint: 'var(--ef-periwinkle)', done: 'You joined Dawn Club', icon: 'clubs' },
      { label: 'Runners', desc: 'Follow runners near you and hype up their runs.', tint: 'var(--ef-sun)', done: 'You’re following Priya', icon: 'follow' },
    ],
  },
  {
    id: 'train', label: 'Train', title: 'Train with people who know running.', Screens: TrainScreens,
    items: [
      { label: 'Coaches & physios', desc: 'Train with certified coaches. Recover with certified physios.', tint: 'var(--ef-sky-blue)', done: 'Session booked', icon: 'pulse' },
      { label: 'AI run analysis', desc: 'Free after every run. See what changed and what to do next.', tint: 'var(--ef-mint)', done: 'Your analysis is ready', icon: 'chart' },
      { label: 'DIY plans', desc: 'Couch to 5K, 10K to 21K, or your first marathon.', tint: 'var(--ef-sun)', done: '2 runs done this week', icon: 'calendar' },
    ],
  },
  {
    id: 'win', label: 'Win', title: 'Finish a challenge. Take something home.', Screens: WinScreens,
    items: [
      { label: 'Challenges', desc: 'Pick a challenge, run it, and watch the ring fill up.', tint: 'var(--ef-coral)', done: 'You ran 5 km today', icon: 'trophy' },
      { label: 'Rewards', desc: 'Swap runics for rewards, and compete for cash prizes.', tint: 'var(--ef-sun)', done: 'Your T-shirt is on its way', icon: 'star' },
      { label: 'Marketplace', desc: 'T-shirts, nutrition and more, picked for runners.', tint: 'var(--ef-pink)', done: 'Order placed', icon: 'bag' },
    ],
  },
];

export default function Pillars() {
  const [[tab, row], setPick] = useState([0, 0]);

  // The menu links to #train and #win: open that tab as the page scrolls here.
  useEffect(() => {
    const fromHash = () => {
      const i = PILLARS.findIndex((p) => `#${p.id}` === window.location.hash);
      if (i >= 0) setPick([i, 0]);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const pickTab = (i: number) => {
    setPick([i, 0]);
    // Drop a stale #train, or picking Train in the menu again would do nothing.
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const pillar = PILLARS[tab];
  const now = pillar.items[row];

  return (
    <section id="pillars" className="band">
      {PILLARS.map((p) => <span key={p.id} id={p.id} className="anchor" />)}
      <div className="wrap">
        <div className="px-head">
          <h2 className="h2">Your super app for running.</h2>
          <div className="glass px-tabs" role="group" aria-label="Features" style={{ '--t': tab } as CSSProperties}>
            {PILLARS.map((p, i) => (
              <button key={p.id} type="button" className="px-tab" aria-pressed={i === tab} onClick={() => pickTab(i)}>{p.label}</button>
            ))}
          </div>
        </div>
        <div className="px" style={{ '--tint': now.tint, '--i': row } as CSSProperties}>
          <p className="px-title">{pillar.title}</p>
          <div className="px-list">
            <div className="px-thumb" aria-hidden="true" />
            {pillar.items.map((it, i) => (
              <button key={it.label} type="button" className="px-row" aria-pressed={i === row} onClick={() => setPick([tab, i])}>
                <span className="px-ic"><Icon name={it.icon} size={24} weight={1.9} /></span>
                <span className="px-txt"><span className="px-name">{it.label}</span><span className="px-desc">{it.desc}</span></span>
              </button>
            ))}
          </div>
          <p className="px-more" aria-live="polite">{now.desc}</p>
          <div className="px-stage">
            <div className="px-ph" role="img" aria-label={`Example app screen: ${now.label}`}>
              <div className="ui" aria-hidden="true"><pillar.Screens key={pillar.id} /></div>
            </div>
            {/* a new key replays the pop */}
            <div key={now.label} className="px-toast" aria-hidden="true"><i><Icon name="tick" size={20} weight={3} /></i>{now.done}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
