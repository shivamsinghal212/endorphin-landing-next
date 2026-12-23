/**
 * Picks the few races and run clubs the homepage shows for each city.
 * Runs on the server, so only the handful of fields a card prints is sent on.
 * Self-check: home-picks.check.mts
 */
import type { ApiEvent } from '@/app/running-events/page';
import { extractCity } from '@/lib/cities';
import { eventPath } from '@/lib/event-path';
import { raceMatchesScope, type RaceScope } from '@/lib/race-city-pages';

const PER_CITY = 4;

/** `canon` is what extractCity() returns; `slug` is the city's own listing page. */
const PLACES = [
  { label: 'All India', name: '', canon: '', slug: '' },
  { label: 'Mumbai', name: 'Mumbai', canon: 'Mumbai', slug: 'mumbai' },
  { label: 'Delhi NCR', name: 'Delhi', canon: 'Delhi/NCR', slug: 'delhi' },
  { label: 'Bengaluru', name: 'Bengaluru', canon: 'Bengaluru', slug: 'bengaluru' },
  { label: 'Hyderabad', name: 'Hyderabad', canon: 'Hyderabad', slug: 'hyderabad' },
  { label: 'Pune', name: 'Pune', canon: 'Pune', slug: 'pune' },
];

export interface CityPicks<T> {
  label: string;
  /** "See all…" button: text and page. */
  all: string;
  href: string;
  items: T[];
}

/** 183 -> 180, so a printed "180+" is always true. */
export const roundDown = (n: number, step: number) => Math.floor(n / step) * step;

/**
 * Takes `n` items in order, but passes over one that repeats a trait already
 * picked (same distance, same city) until nothing fresh is left.
 */
function pickVaried<T>(pool: T[], n: number, traits: (t: T) => string[]): T[] {
  const picked: T[] = [];
  const seen = new Set<string>();
  for (const strict of [true, false]) {
    for (const item of pool) {
      if (picked.length === n) return picked;
      if (picked.includes(item)) continue;
      const mine = traits(item);
      if (strict && mine.some((t) => seen.has(t))) continue;
      mine.forEach((t) => seen.add(t));
      picked.push(item);
    }
  }
  return picked;
}

// ─── Races ──────────────────────────────────────────────────────────

export type Distance = 'Ultra' | '42K' | '21K' | '10K' | '5K';

export interface RacePick {
  id: string;
  href: string;
  when: string;
  num: Distance;
  img: string | null;
  title: string;
  place: string;
  fee: string;
}

const DISTANCES: [Distance, RaceScope][] = [
  ['Ultra', 'ultra-in'],
  ['42K', 'marathon-in'],
  ['21K', 'half-marathon-in'],
  ['10K', '10k-in'],
  ['5K', '5k-in'],
];

const distancesOf = (r: ApiEvent) => DISTANCES.filter(([, scope]) => raceMatchesScope(r, scope));

/** Organisers' titles carry shouting, years and sales lines; a card has room for the name. */
export function tidyTitle(raw: string): string {
  const name = raw
    .replace(/\s+/g, ' ')
    .split(/ [-–—|] | \(/)[0]
    .replace(/\b20\d\d\b|\b\d+(st|nd|rd|th) edition\b|\bedition[- ]?\d+\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim() || raw.trim();
  if (name !== name.toUpperCase()) return name;
  return name.toLowerCase().replace(/(^|[\s&-])([a-z])/g, (_, gap, c) => gap + c.toUpperCase());
}

// The same race often arrives from two listing sites with slightly different names.
const raceKey = (r: ApiEvent) =>
  tidyTitle(r.title).toLowerCase().replace(/[^a-z]/g, '').slice(0, 12) + r.startTime.slice(0, 10);

const istDate = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString('en-GB', { ...opts, timeZone: 'Asia/Kolkata' });

function toRacePick(r: ApiEvent): RacePick {
  const loc = (r.locationName || '').trim();
  return {
    id: r.id,
    href: eventPath(r),
    when: `${istDate(r.startTime, { weekday: 'short' })}, ${istDate(r.startTime, { day: 'numeric', month: 'short' })}`,
    num: distancesOf(r)[0][0],
    img: r.imageUrl || null,
    title: tidyTitle(r.title),
    place: loc.length <= 24 && !loc.includes(',') ? loc : extractCity(loc) || 'India',
    fee: r.priceMin == null ? 'See entry fee' : r.priceMin === 0 ? 'Free' : `From ₹${r.priceMin.toLocaleString('en-IN')}`,
  };
}

// Listing sites file rides, walks and children's runs under running too.
const NOT_A_RACE = /\b(ride|cycl\w*|cyclothon|walkathon|walk|kids?|kidz\S*|swim\w*)\b/i;

/** `races` must be upcoming and sorted soonest first, as fetchAllRaces returns them. */
export function pickRaces(races: ApiEvent[], now = Date.now()): CityPicks<RacePick>[] {
  const keys = new Set<string>();
  const open = races.filter((r) => {
    if (NOT_A_RACE.test(r.title)) return false;
    if (r.soldOut || !r.locationName || Date.parse(r.startTime) < now) return false;
    if (r.registrationEndDate && Date.parse(r.registrationEndDate) < now) return false;
    if (!distancesOf(r).length || keys.has(raceKey(r))) return false;
    keys.add(raceKey(r));
    return true;
  });
  return PLACES.map((p) => {
    const pool = p.canon ? open.filter((r) => extractCity(r.locationName) === p.canon) : open;
    const picked = pickVaried(pool, PER_CITY, (r) => [
      distancesOf(r)[0][0],
      ...(p.canon ? [] : [`in ${extractCity(r.locationName)}`]),
    ]);
    return {
      label: p.label,
      all: p.name ? `See all races in ${p.name}` : `See all ${roundDown(races.length, 50)}+ races`,
      href: p.slug ? `/running-events/in/${p.slug}` : '/running-events',
      items: picked.sort((a, b) => a.startTime.localeCompare(b.startTime)).map(toRacePick),
    };
  }).filter((c) => c.items.length > 0);
}

// ─── Run clubs ──────────────────────────────────────────────────────

export interface ListedClub {
  slug: string;
  name: string;
  city?: string | null;
  tags?: string[] | null;
  postRunActivities?: string[] | null;
  isFeatured?: boolean;
  headerImageUrl?: string | null;
  logoUrl?: string | null;
  stats?: { members?: number; runsThisMonth?: number } | null;
}

export type Vibe = 'party' | 'play' | 'race' | 'fit' | 'coffee';

export interface ClubPick {
  slug: string;
  vibe: Vibe;
  img: string | null;
  name: string;
  place: string;
  /** "After the run" or "Known for", then what. */
  lab: string;
  does: string;
}

// A club's vibe is read from what it says it does after a run, or for race
// crews from its training tags. Rarest vibe first: nearly everyone has coffee.
const VIBE_WORDS: [Vibe, RegExp][] = [
  ['race', /^(marathon-training|marathon|ultramarathon|trail-running|endurance|long-runs)$/],
  ['party', /rave|party|^dj|^dance$|music|karaoke/],
  ['play', /pickleball|padel|tennis|badminton|football|basketball|cricket|frisbee|dodgeball|bowling|games|climbing|bouldering/],
  ['fit', /yoga|zumba|pilates|strength|hyrox|hiit|dance-cardio|dance-fitness|calisthenics|hybrid/],
  ['coffee', /coffee|brunch|breakfast|chai/],
];

const wordsFor = (c: ListedClub, vibe: Vibe) => {
  const re = VIBE_WORDS.find((v) => v[0] === vibe)![1];
  return ((vibe === 'race' ? c.tags : c.postRunActivities) ?? []).filter((w) => re.test(w));
};

const sentence = (words: string[]) => {
  const text = words.join(', ').replace(/-/g, ' ').replace(/\bdj\b/g, 'DJ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// A cover the club set itself, else its newest run's picture, else its logo.
// (A club that never set a cover has its logo in both fields.)
const clubImage = (c: ListedClub, runPhotos: Map<string, string>) =>
  (c.headerImageUrl !== c.logoUrl && c.headerImageUrl) || runPhotos.get(c.slug) || c.logoUrl || null;

/** `runPhotos` is fetchClubRunPhotos(): having one also means the club ran lately. */
export function pickClubs(clubs: ListedClub[], runPhotos = new Map<string, string>()): CityPicks<ClubPick>[] {
  // Clubs that ran lately, then the busiest. `members` is a follower count, good enough to rank by, not to print.
  const score = (c: ListedClub) =>
    (c.isFeatured ? 1e9 : 0) + (runPhotos.has(c.slug) ? 1e7 : 0) + (c.stats?.runsThisMonth ? 1e6 : 0) + Math.min(c.stats?.members ?? 0, 999_999);
  const pairs = [...clubs]
    .sort((a, b) => score(b) - score(a))
    .flatMap((club) => VIBE_WORDS.filter(([v]) => wordsFor(club, v).length).map(([vibe]) => ({ club, vibe })))
    // Race crews are smaller, so they'd never make the cut on size: one always goes first.
    .sort((a, b) => Number(b.vibe === 'race') - Number(a.vibe === 'race'));

  return PLACES.map((p) => {
    const pool = p.canon ? pairs.filter((x) => extractCity(x.club.city) === p.canon) : pairs;
    // One card per vibe, never the same club twice.
    const taken = new Set<string>();
    const varied = pickVaried(pool, pool.length, (x) => [
      x.vibe, x.club.slug, ...(p.canon ? [] : [`in ${extractCity(x.club.city)}`]),
    ]).filter((x) => !taken.has(x.club.slug) && taken.add(x.club.slug)).slice(0, PER_CITY);
    return {
      label: p.label,
      all: p.name ? `See all clubs in ${p.name}` : `See all ${roundDown(clubs.length, 10)}+ run clubs`,
      href: p.slug ? `/run-clubs/${p.slug}` : '/clubs',
      items: varied.map(({ club, vibe }) => {
        const mine = wordsFor(club, vibe);
        const rest = vibe === 'race' ? [] : (club.postRunActivities ?? []).filter((w) => !mine.includes(w));
        return {
          slug: club.slug,
          vibe,
          img: clubImage(club, runPhotos),
          name: club.name.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').split(/ ?[|(@]/)[0].trim() || club.name,
          place: (club.city || 'India').replace('Bangalore', 'Bengaluru'),
          lab: vibe === 'race' ? 'Known for' : 'After the run',
          does: sentence([...mine, ...rest].slice(0, 2)),
        };
      }),
    };
  }).filter((c) => c.items.length > 0);
}
