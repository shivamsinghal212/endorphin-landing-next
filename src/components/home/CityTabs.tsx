'use client';

import Link from 'next/link';
import { useState, type CSSProperties, type ReactNode } from 'react';

/**
 * A heading, a city picker and one grid of cards per city. Every grid is in the
 * page (search engines see all the links); picking a city unhides its grid,
 * which also replays the cards' drop-in.
 */
export default function CityTabs({ title, sub, label, cities, children }: {
  title: string;
  sub: string;
  /** Names the picker for screen readers. */
  label: string;
  cities: { label: string; all: string; href: string }[];
  /** One list of cards per city, in the same order. */
  children: ReactNode[];
}) {
  const [at, setAt] = useState(0);
  const thumb = { '--n': cities.length, '--rows': Math.ceil(cities.length / 3), '--c': at, '--m': at % 3, '--r': Math.floor(at / 3) };
  return (
    <>
      <div className="bb-head">
        <div>
          <h2 className="h2">{title}</h2>
          <p className="bb-sub">{sub}</p>
        </div>
        <div className="glass bb-pick" role="group" aria-label={label} style={thumb as CSSProperties}>
          {cities.map((c, i) => (
            <button key={c.label} type="button" className="bb-city" aria-pressed={i === at} onClick={() => setAt(i)}>{c.label}</button>
          ))}
        </div>
      </div>
      {cities.map((c, i) => (
        <div key={c.label} className="bb-grid" hidden={i !== at}>{children[i]}</div>
      ))}
      <div className="bb-more"><Link className="btn" href={cities[at].href}>{cities[at].all}</Link></div>
    </>
  );
}
