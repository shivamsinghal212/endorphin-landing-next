import { Icon, type IconName } from './Art';
import DownloadLink from './DownloadLink';
import RouteRunner from './RouteRunner';
import { Lane, Track } from './StoryArt';

interface Stop {
  when: string;
  title: string;
  tint: string;
  pic: string;
  alt: string;
  toast: [icon: IconName, title: string, text: string];
  uses: [icon: IconName, label: string][];
}

const STOPS: Stop[] = [
  {
    when: 'Day 1', title: 'Amit finds his race.', tint: '#FF9477',
    pic: 'amit-finds-race', alt: 'Amit, a runner in a blue vest, smiling at his phone beside a small red race flag',
    toast: ['tick', 'You’re registered', 'Half marathon · 10 weeks to go'],
    uses: [['flag', 'Races']],
  },
  {
    when: 'Week 1', title: 'He finds his crew.', tint: '#A3B8FA',
    pic: 'amit-club-run', alt: 'Amit laughing as he runs between two friends from his club',
    toast: ['clubs', 'RSVP confirmed', 'Sunday long run · 6:00 AM'],
    uses: [['clubs', 'Run clubs'], ['search', 'Runners']],
  },
  {
    when: 'Week 2', title: 'He trains without guessing.', tint: '#FCD766',
    pic: 'amit-training', alt: 'Amit mid-stride on a training run, checking his watch',
    toast: ['chart', 'AI run analysis', 'Your last 2 km were your quickest'],
    uses: [['calendar', 'DIY plans'], ['chart', 'AI run analysis'], ['person', 'Coaches']],
  },
  {
    when: 'Week 7', title: 'His kilometres start to count.', tint: '#A9DFAC',
    pic: 'amit-trophy', alt: 'Amit holding up a gold trophy with coins floating around him',
    toast: ['trophy', 'Challenge finished', '+500 runics'],
    uses: [['trophy', 'Challenges'], ['star', 'Rewards and cash prizes'], ['bag', 'Marketplace']],
  },
  {
    when: 'Week 10 · Race day', title: 'Race day. He finishes.', tint: '#FBB3BF',
    pic: 'amit-finish', alt: 'Amit breaking the finish tape with both arms raised and a medal around his neck',
    toast: ['flag', 'Your result is in', 'Share it, or compare with other runners'],
    uses: [['chart', 'Race results']],
  },
  {
    when: 'The day after', title: 'He recovers properly.', tint: 'var(--ef-sky-blue)',
    pic: 'amit-stretch', alt: 'Amit sitting on a yoga mat, stretching one leg the day after his race',
    toast: ['pulse', 'Physio booked', 'Recovery session · Tuesday'],
    uses: [['pulse', 'Physios']],
  },
];

export default function Story() {
  return (
    <section id="story" className="wrap story">
      <RouteRunner>
        <div className="story-head">
          <div>
            <h2 className="h2">Meet Amit. He’s running his <em>first</em> half marathon.</h2>
            <p>From finding the race to recovering after it, this is how he uses Endorfin. <strong>Scroll to follow him.</strong></p>
          </div>
          <a className="line-link" href="#pillars">See each feature up close</a>
        </div>

        <div className="rt-hud" aria-hidden="true">
          <div>
            <span className="rt-a">A</span>
            <span className="rt-num">The day after</span>
            <span className="rt-bars">{STOPS.map((s) => <span key={s.when} className="rt-bar" />)}</span>
          </div>
        </div>

        <div className="rt">
          <Track />
          <Lane />
          {STOPS.map((s, i) => (
            <div
              key={s.when}
              className={`rt-stop ${i % 2 ? 'rt-r' : 'rt-l'}`}
              data-when={s.when}
              // the stops sit 350 apart on the 2310-tall track drawing, the first at 235
              style={{ '--y': `${((235 + 350 * i) / 2310) * 100}%` } as React.CSSProperties}
            >
              <span className="rt-pin" aria-hidden="true" />
              <div className="rt-moment">
                <div className="rt-pic">
                  <img src={`/images/home/${s.pic}.webp`} alt={s.alt} width={640} height={640} loading="lazy" />
                </div>
              </div>
              <div className="rt-card" style={{ background: s.tint }}>
                <p className="rt-when">{`0${i + 1} · ${s.when}`}</p>
                <h3>{s.title}</h3>
                <div className="rt-toast">
                  <i style={{ background: s.tint }}><Icon name={s.toast[0]} size={20} /></i>
                  <span><b>{s.toast[1]}</b>{s.toast[2]}</span>
                </div>
                <div className="rt-uses">
                  {s.uses.map(([icon, label]) => (
                    <span key={label} className="rt-chip"><Icon name={icon} size={16} weight={1.8} />{label}</span>
                  ))}
                </div>
                {i === STOPS.length - 1 && (
                  <div className="rt-end-cta">
                    <DownloadLink className="btn">Download app</DownloadLink>
                    <a className="line-link" href="#races">See upcoming races</a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </RouteRunner>
    </section>
  );
}
