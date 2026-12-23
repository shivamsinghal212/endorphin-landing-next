import type { Metadata } from 'next';
import ClubsExperiencesPage from '../clubs/clubs-experiences-page';
import '../clubs/[slug]/club-profile.css';
import '../clubs/clubs-directory.css';
import { API_BASE } from '@/lib/api';
import { eventPath } from '@/lib/event-path';
import { eventAttendance, istDate, safeEndDate } from '@/lib/event-schema';
import { toRaceCardData } from '@/lib/race-card-data';
import { extractCity } from '@/lib/cities';
import { getSessionToken } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Running Events in India — every event, listed',
  description:
    "Every running event in India, in one feed. Browse marathons, half marathons, 10K and 5K events in Delhi, Mumbai, Bengaluru, Hyderabad, Chennai and beyond. RSVP in a tap.",
  alternates: { canonical: 'https://www.endorfin.run/running-events' },
  openGraph: {
    type: 'website',
    url: 'https://www.endorfin.run/running-events',
    title: 'Running Events in India — every event, listed | Endorfin',
    description:
      'Every running event in India, in one feed. Marathons, half marathons, 10K and 5K events across 45+ Indian cities.',
    siteName: 'Endorfin',
    locale: 'en_IN',
    images: ['/og-image.png'],
  },
};

export interface ApiEvent {
  id: string;
  slug?: string;
  title: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  locationName?: string;
  locationAddress?: string;
  startTime: string;
  endTime?: string | null;
  registrationEndDate?: string | null;
  organizerName?: string;
  priceMin?: number;
  currency?: string;
  eventType?: string;
  // The authoritative virtual/in-person column. `eventType` is not — see
  // lib/event-schema.ts.
  eventFormat?: 'virtual' | 'in_person' | null;
  totalTicketsSold?: number | null;
  venueName?: string;
  soldOut?: boolean;
  goingCount?: number;
  isFeatured?: boolean;
  registrationUrl?: string | null;
  distanceCategories?: Array<{ categoryName?: string }>;
  couponCode?: string | null;
  couponDiscountPercent?: number | null;
  hasCoupon?: boolean;
}

// API caps `limit` at 50 and returns { items, total, page, pages }. Page
// through the result set so /running-events can display every upcoming event. Hard
// cap at 20 pages (1000 events) as a guard against runaway loops.
async function getRaces(token: string | null): Promise<ApiEvent[]> {
  const PAGE_SIZE = 50;
  const MAX_PAGES = 20;
  // When authed we can't use the Next data cache (response varies by user),
  // so go fresh. For anon traffic — the vast majority — cache for 10 minutes
  // so TTFB doesn't spike when the cache expires.
  const fetchInit: RequestInit = {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    ...(token ? { cache: 'no-store' } : { next: { revalidate: 600 } }),
  };
  try {
    const fetchPage = async (page: number) => {
      const res = await fetch(
        `${API_BASE}/api/v1/events?limit=${PAGE_SIZE}&page=${page}`,
        fetchInit,
      );
      if (!res.ok) return { items: [] as ApiEvent[], pages: 0 };
      const data = await res.json();
      return { items: (data.items || []) as ApiEvent[], pages: Math.max(1, Number(data.pages) || 1) };
    };

    // Fetch page 1 to learn how many pages exist, then fan-out the rest in
    // parallel. Sequential pagination was costing 4–5s TTFB; parallel cuts it
    // to ~max(single page latency).
    const first = await fetchPage(1);
    const collected: ApiEvent[] = [...first.items];
    const totalPages = Math.min(first.pages, MAX_PAGES);
    if (totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) => fetchPage(i + 2)),
      );
      for (const r of rest) collected.push(...r.items);
    }

    const cutoff = Date.now() - 86400000;
    // The API can return one event on two pages (rows shift while we page).
    const seen = new Set<string>();
    return collected
      .filter((e) => !seen.has(e.id) && seen.add(e.id))
      .filter((e) => e.startTime && new Date(e.startTime).getTime() >= cutoff)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  } catch {
    return [];
  }
}

function buildJsonLd(races: ApiEvent[]) {
  if (!races.length) return null;
  const listed = races.slice(0, 30);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Running Events in India',
    description:
      'Every running event in India — marathons, half marathons, 10K and 5K events across 45+ cities',
    url: 'https://www.endorfin.run/running-events',
    // Must match the number of itemListElement entries actually emitted, not
    // the size of the underlying set — declaring 243 while shipping 30
    // misrepresents the list.
    numberOfItems: listed.length,
    itemListElement: listed.map((r, i) => {
      const locationLabel = r.locationName || 'India';
      const validFromAnchor = r.registrationEndDate || r.startTime;
      const validFrom = new Date(
        new Date(validFromAnchor).getTime() - 90 * 24 * 60 * 60 * 1000,
      ).toISOString();
      const eventUrl = `https://www.endorfin.run${eventPath(r)}`;
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Event',
          name: r.title,
          startDate: istDate(r.startTime),
          endDate: safeEndDate(r.startTime, r.endTime),
          eventStatus: 'https://schema.org/EventScheduled',
          ...eventAttendance(
            r,
            {
              name: r.locationName || 'India',
              address: {
                addressLocality: extractCity(r.locationName || '') || r.locationName || undefined,
                addressCountry: 'IN',
              },
            },
            eventUrl,
          ),
          description:
            r.description ||
            `${r.title} — a running event in ${locationLabel}. Register on Endorfin.`,
          organizer: { '@type': 'Organization', name: r.organizerName || 'Endorfin' },
          performer: { '@type': 'PerformingGroup', name: 'Event participants' },
          ...(r.priceMin != null && {
            offers: {
              '@type': 'Offer',
              price: String(r.priceMin),
              priceCurrency: r.currency || 'INR',
              availability: r.soldOut
                ? 'https://schema.org/SoldOut'
                : 'https://schema.org/InStock',
              url: eventUrl,
              validFrom,
              ...(r.registrationEndDate && { validThrough: r.registrationEndDate }),
            },
          }),
          ...(r.imageUrl && { image: r.imageUrl }),
          url: eventUrl,
        },
      };
    }),
  };
}

/**
 * The merged index: run clubs, club events and races on one page.
 *
 * This absorbed the old /experiences design rather than the other way round,
 * deliberately. /running-events is the ranked URL — sitemap priority 0.9, and
 * every /running-events/{scope}/{city} lander and /running-events/{slug}
 * detail hangs off it. /experiences had one event in its life and was never
 * in the sitemap, so it 301s here (see next.config.ts) and nothing that ranks
 * has to move or reindex.
 *
 * The BreadcrumbList lives in ClubsExperiencesPage now — this page used to
 * emit its own, and after the merge both fired, putting two identical
 * breadcrumb graphs on one document.
 *
 * `races` is passed down for two jobs: the Event ItemList JSON-LD here, and
 * the closing "All upcoming races" grid in ClubsView. The rails show 12; that
 * grid SSRs an anchor for every upcoming race (~250) and is how Google reaches
 * the detail pages, so it is not optional.
 */
export default async function RacesPage() {
  const token = await getSessionToken();
  const races = await getRaces(token);
  const jsonLd = buildJsonLd(races);

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}
      {/* Projected, not the raw array: ClubsView is a client component, so
          whatever is passed here is serialised into the flight payload for
          every visitor. Handing it full ApiEvent objects made this document
          3.8 MB, 84% of it fields nothing renders. buildJsonLd above keeps
          the full objects — that runs on the server only. */}
      <ClubsExperiencesPage variant="running-events" races={races.map(toRaceCardData)} />
    </>
  );
}
