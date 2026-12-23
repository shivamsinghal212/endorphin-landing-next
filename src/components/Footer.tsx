import Link from 'next/link';
import { Suspense } from 'react';
import { LogoMark } from './HeaderClient';
import './home/chrome.css';
import type { ApiEvent } from '@/app/running-events/page';
import {
  CLUB_CITY_PAGES,
  MIN_CLUBS_PER_CITY,
  clubsForCityPage,
} from '@/lib/club-city-pages';
import {
  RACE_CITY_PAGES,
  RACE_SCOPE_META,
  filterRacesForCityScope,
  passesQualityGate,
  type RaceScope,
} from '@/lib/race-city-pages';
import { fetchAllClubsList } from '@/lib/clubs-list';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://api.endorfin.run';
const SITE = 'https://www.endorfin.run';

const LINKS = [
  ['Races', '/running-events'],
  ['Run clubs', '/clubs'],
  ['For clubs', '/for-clubs'],
  ['Create event', '/create'],
  ['Runners’ Talk', '/runners-talk'],
  ['Support', '/support'],
  ['Privacy', '/privacy'],
  ['Terms', '/terms'],
  ['Challenge terms', '/challenge-terms'],
];

const INSTAGRAM_URL = 'https://www.instagram.com/hacknflex/';
const LINKEDIN_URL = 'https://www.linkedin.com/company/endorfin-run/';

type ListedClub = { slug: string; name: string; city: string };

// Paginated via fetchAllClubsList: the list endpoint caps at 50/page, so a
// single fetch would hide clubs past the first 50 and undercount the SEO
// city links below (the bug that 404'd /run-clubs/gurgaon).
function fetchClubs(): Promise<ListedClub[]> {
  return fetchAllClubsList<ListedClub>();
}

async function fetchRaces(): Promise<ApiEvent[]> {
  const PAGE_SIZE = 50;
  const MAX_PAGES = 20;
  const collected: ApiEvent[] = [];
  try {
    let page = 1;
    let totalPages = 1;
    do {
      const res = await fetch(
        `${API_BASE}/api/v1/events?limit=${PAGE_SIZE}&page=${page}`,
        { next: { revalidate: 3600 } },
      );
      if (!res.ok) break;
      const data = await res.json();
      const items: ApiEvent[] = data.items || [];
      collected.push(...items);
      totalPages = Math.max(1, Number(data.pages) || 1);
      if (items.length < PAGE_SIZE) break;
      page += 1;
    } while (page <= totalPages && page <= MAX_PAGES);
  } catch {
    return [];
  }
  const cutoff = Date.now() - 86_400_000;
  return collected.filter(
    (e) => e.startTime && new Date(e.startTime).getTime() >= cutoff,
  );
}

/**
 * SEO cross-link block — internal links to /run-clubs/[city] and
 * /running-events/[scope]/[city] pages that pass quality gates. Streamed in via
 * Suspense so an API hiccup never blocks the rest of the footer.
 */
async function SeoFooterLinks() {
  const [clubs, races] = await Promise.all([fetchClubs(), fetchRaces()]);

  const clubCities = CLUB_CITY_PAGES
    .map((p) => ({ page: p, count: clubsForCityPage(clubs, p).length }))
    .filter((x) => x.count >= MIN_CLUBS_PER_CITY)
    .sort((a, b) => b.count - a.count);

  function citiesForScope(scope: RaceScope) {
    return RACE_CITY_PAGES.map((p) => ({
      page: p,
      count: filterRacesForCityScope(races, p, scope).length,
    }))
      .filter((x) => passesQualityGate(x.count, scope))
      .sort((a, b) => b.count - a.count);
  }

  const racesAllCities = citiesForScope('in');
  const marathonCities = citiesForScope('marathon-in');
  const halfMarathonCities = citiesForScope('half-marathon-in');
  const tenKCities = citiesForScope('10k-in');
  const ultraCities = citiesForScope('ultra-in');

  const scopeColumns = [
    racesAllCities,
    marathonCities,
    halfMarathonCities,
    tenKCities,
    ultraCities,
  ];
  if (clubCities.length === 0 && scopeColumns.every((c) => c.length === 0)) {
    return null;
  }

  const columns: { title: string; links: { href: string; label: string }[] }[] = [];

  /**
   * A column needs a few cities to be worth showing. Each individual page is
   * already gated on race count (passesQualityGate), but a column holding one
   * lone link reads as broken and adds a footer row for almost no crawl value
   * — ultra currently qualifies in exactly one city.
   */
  const MIN_CITIES_PER_COLUMN = 3;
  const addScopeColumn = (
    title: string,
    scope: RaceScope,
    cities: { page: { slug: string; name: string } }[],
  ) => {
    if (cities.length < MIN_CITIES_PER_COLUMN) return;
    columns.push({
      title,
      links: cities.map(({ page }) => ({
        href: `/running-events/${scope}/${page.slug}`,
        label: `${RACE_SCOPE_META[scope].noun} in ${page.name}`,
      })),
    });
  };

  addScopeColumn('Running events by city', 'in', racesAllCities);
  addScopeColumn('Marathons by city', 'marathon-in', marathonCities);
  addScopeColumn('Half marathons by city', 'half-marathon-in', halfMarathonCities);
  addScopeColumn('10K runs by city', '10k-in', tenKCities);
  addScopeColumn('Ultra marathons by city', 'ultra-in', ultraCities);
  if (clubCities.length > 0) {
    columns.push({
      title: 'Run clubs by city',
      links: clubCities.map(({ page }) => ({
        href: `/run-clubs/${page.slug}`,
        label: `Run clubs in ${page.name}`,
      })),
    });
  }

  return (
    <div className="v1-footer-seo">
      <div className="v1-footer-seo-grid">
        {columns.map((col) => (
          <div key={col.title}>
            <div className="v1-footer-col-title">{col.title}</div>
            <ul className="v1-footer-links">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The site footer, on every public page. */
export default function Footer() {
  return (
    <div className="hm">
      <footer className="wrap ft">
        <Link className="hd-logo" href="/"><LogoMark />endorfin</Link>
        <nav className="ft-l" aria-label="Footer">
          {LINKS.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        {/* closed by default, but the links are in the page for search engines */}
        <details className="ft-city">
          <summary>Races and run clubs by city</summary>
          <Suspense fallback={null}><SeoFooterLinks /></Suspense>
        </details>
        <div className="ft-m">
          <span>Made in India, for India’s runners.</span>
          <span><a href="mailto:hello@endorfin.run">hello@endorfin.run</a><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a><a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a></span>
        </div>
      </footer>
    </div>
  );
}
