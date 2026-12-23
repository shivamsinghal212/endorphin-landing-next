// Small drawn pieces shared by the homepage sections: line icons, runners'
// faces, the runic coin and the club vest.

const ICONS = {
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  clubs: 'M6 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3 3 0 0 1 0 5.6M18 14.5c1.8.8 3 2.6 3 5.5',
  follow: 'M5 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7M19 8v6M16 11h6',
  person: 'M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7',
  search: 'M5 11a6 6 0 1 0 12 0a6 6 0 1 0-12 0M20 20l-4.5-4.5',
  pulse: 'M3 12h4l2-5 4 10 2-5h6',
  chart: 'M4 19V5M4 19h16M8 15l3-4 3 2 4-6',
  calendar: 'M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM4 10h16M9 3v4M15 3v4',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6',
  star: 'M12 4l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z',
  bag: 'M6 8h12l1 12H5L6 8zM9 8V7a3 3 0 0 1 6 0v1',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  download: 'M12 4v11M7 10.5l5 5 5-5M5 20h14',
  sunrise: 'M12 4v2M5 7l1.5 1.5M19 7l-1.5 1.5M3 18h18M7 18a5 5 0 0 1 10 0',
  hill: 'M4 17l5-9 4 6 2-3 5 6z',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
  sparkle: 'M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z',
  shirt: 'M8 4l-5 3 2 4 2-1v10h10V10l2 1 2-4-5-3c-1 2-7 2-8 0z',
  gift: 'M4 9h16v4H4zM5.5 13v7h13v-7M12 9v11M12 9c-5 0-5-5-2.5-5S12 9 12 9zM12 9c5 0 5-5 2.5-5S12 9 12 9z',
  cash: 'M3 7h18v10H3zM9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  coffee: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3v2.5M12.5 3v2.5',
  music: 'M9 18V6l10-2v11M9 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M19 15a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0',
  ball: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M6.5 6.2c3 3.3 3 8.3 0 11.6M17.5 6.2c-3 3.3-3 8.3 0 11.6',
  stopwatch: 'M5 14a7 7 0 1 0 14 0a7 7 0 1 0-14 0M12 14l2.5-2.5M10 3h4M12 3v4',
  dumbbell: 'M7 7v10M17 7v10M3.5 9.5v5M20.5 9.5v5M7 12h10',
};

export type IconName = keyof typeof ICONS;

export function Icon({ name, size, weight = 2 }: { name: IconName; size: number; weight?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

const FRINGE = 'M14 23c-1-9 4-13 10-13s11 4 10 13c-2-4-4-6-10-6s-8 2-10 6z';
const LONG = 'M12 34V22c0-8 5-12 12-12s12 4 12 12v12h-5V22c-4 0-8-1-10-4-1 3-3 4-4 4v12z';
const PEOPLE = {
  priya: { bg: '#C9D3FF', skin: '#C98B62', hair: '#2B1D18', top: '#FFC93C', cut: LONG },
  kabir: { bg: '#BFE8C2', skin: '#B97A52', hair: '#1E1614', top: '#1F5BFF', cut: FRINGE },
  sara: { bg: '#FFD0C2', skin: '#DBA27C', hair: '#4A2C20', top: '#12A594', cut: 'M14 23c-1-9 4-13 10-13s11 4 10 13c-3-3-5-6-10-6s-7 3-10 6z' },
  dev: { bg: '#FFE3A3', skin: '#A86A44', hair: '#1E1614', top: '#E6232A', cut: FRINGE },
};

export function Face({ who, size }: { who: keyof typeof PEOPLE; size: number }) {
  const { bg, skin, hair, top, cut } = PEOPLE[who];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      style={{ flex: '0 0 auto', borderRadius: '50%', background: bg }}
    >
      {who === 'priya' && <path d="M12 34V22h24v12z" fill={hair} />}
      <path d="M8 50c0-9 7-14 16-14s16 5 16 14z" fill={top} />
      <rect x="20" y="29" width="8" height="10" rx="4" fill={skin} />
      <ellipse cx="24" cy="23" rx="9" ry="10.5" fill={skin} />
      {who === 'sara' && <circle cx="24" cy="8" r="5" fill={hair} />}
      <path d={cut} fill={hair} />
      <circle cx="20.5" cy="24" r="1.2" fill="#23272B" />
      <circle cx="27.5" cy="24" r="1.2" fill="#23272B" />
      <path d="M20.5 28.2c2 2 5 2 7 0" fill="none" stroke="#23272B" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** A runic, the coin challenges pay out in. */
export function Coin() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" style={{ flex: '0 0 auto' }} aria-hidden="true">
      <circle cx="26" cy="26" r="25" fill="#F2A900" />
      <circle cx="26" cy="26" r="20" fill="#FFCB3D" />
      <path d="M21 38V14l10 6.5-10 6.5 10 10" fill="none" stroke="#8A5A00" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A club's race vest: hem in the club's colour, its icon on the chest. */
export function Vest({ trim, icon }: { trim: string; icon: IconName }) {
  return (
    <svg className="cl-vest" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M36 8h13c1 21 21 21 22 0h13c0 23 5 33 14 38v62c-24 6-52 6-76 0V46c9-5 14-15 14-38z" fill="#fff" />
      <path d="M49 8c1 21 21 21 22 0M36 8c0 23-5 33-14 38M84 8c0 23 5 33 14 38" fill="none" stroke="#121515" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M22 98c24 6 52 6 76 0v10c-24 6-52 6-76 0z" fill={trim} />
      <g transform="translate(36 41)">
        <Icon name={icon} size={48} />
      </g>
    </svg>
  );
}
