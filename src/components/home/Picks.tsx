import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { CityPicks, ClubPick, Distance, RacePick } from '@/lib/home-picks';
import { Icon, Vest } from './Art';
import CityTabs from './CityTabs';
import Photo from './Photo';
import { VIBES } from './vibes';

// One colour per distance, so the same colour always means the same race.
const TINTS: Record<Distance, string> = { '5K': 'var(--ef-sun)', '10K': 'var(--ef-coral)', '21K': 'var(--ef-periwinkle)', '42K': 'var(--ef-mint)', Ultra: 'var(--ef-pink)' };

const Go = () => <span className="bb-go" aria-hidden="true"><Icon name="arrow" size={18} /></span>;

/** Upcoming races, each with its own cover. */
export function Races({ cities }: { cities: CityPicks<RacePick>[] }) {
  if (!cities.length) return null;
  return (
    <section id="races" className="wrap sec">
      <CityTabs title="Where are you running next?" sub="Pick a city to see its marathons, half marathons and other running events." label="City" cities={cities}>
        {cities.map((c) =>
          c.items.map((r, d) => (
            <Link key={r.id} className="bb" href={r.href} style={{ '--tint': TINTS[r.num], '--d': d } as CSSProperties}>
              <div className="bb-top"><Photo src={r.img} whole><Icon name="flag" size={48} /></Photo></div>
              <div className="bb-body">
                <div className="bb-line"><span className="bb-num">{r.num}</span>{r.when}</div>
                <div className="bb-name">{r.title}</div>
                <div className="bb-place">{r.place}</div>
                <div className="bb-foot"><span>{r.fee}</span><Go /></div>
              </div>
            </Link>
          )),
        )}
      </CityTabs>
    </section>
  );
}

/** Run clubs, one of each kind per city. */
export function RunClubs({ cities }: { cities: CityPicks<ClubPick>[] }) {
  if (!cities.length) return null;
  return (
    <section id="run-clubs" className="band">
      <div className="wrap">
        <CityTabs title="Find your kind of run club." sub="Some race. Some rave. Pick a city and find your crew." label="City for run clubs" cities={cities}>
          {cities.map((c) =>
            c.items.map((club, d) => {
              const v = VIBES[club.vibe];
              return (
                <Link key={club.slug} className="bb cl" href={`/clubs/${club.slug}`} style={{ '--tint': v.tint, '--d': d } as CSSProperties}>
                  <div className="bb-top">
                    <Photo src={club.img}><Vest trim={v.trim} icon={v.icon} /></Photo>
                    <div className="cl-crew"><Icon name={v.icon} size={18} />{v.crew}</div>
                  </div>
                  <div className="bb-body">
                    <div className="bb-name">{club.name}</div>
                    <div className="bb-place">{club.place}</div>
                    <div className="bb-foot"><span><span className="cl-lab">{club.lab}</span>{club.does}</span><Go /></div>
                  </div>
                </Link>
              );
            }),
          )}
        </CityTabs>
      </div>
    </section>
  );
}
