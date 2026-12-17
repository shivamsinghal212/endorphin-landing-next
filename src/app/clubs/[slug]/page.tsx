import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getClub, type Club, type ClubAdminPerson } from '@/lib/admin-api';
import { clubsApi, remindersApi, type Event, type MyMembership, type Reminder } from '@/lib/api';
import { getSessionEmail, getSessionToken } from '@/lib/session';
import { eventPlaceJsonLd } from '@/lib/event-seo';
import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/store-links';
import type { ClubEvent } from '../page';
import { ClaimClubLink } from './claim-club-link';
import { Coaches } from './coaches';
import { ClubIcons } from './club-icons';
import { JoinClubButton } from './join-club-button';
import { RunGallery } from './run-gallery';
import { PreviousRunsList, RunFacts, hasExtraMedia, runImage } from './previous-runs-list';
import { PhotoMosaic, type MosaicPhoto } from './photo-mosaic';
import { AppQr } from './app-qr';
import { NextRun } from './next-run';
import { UpcomingList } from './upcoming-list';
import { OrganiserEvents } from './organiser-events';
import './club-profile.css';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://api.endorfin.run';

async function getClubEvents(slug: string): Promise<ClubEvent[]> {
  try {
    const res = await fetch(
      `${API_BASE}/api/v1/clubs/${encodeURIComponent(slug)}/events`,
      { next: { revalidate: 60 } },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as ClubEvent[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// Ticketed races published by the organiser this club is linked to (returns []
// for a club that isn't also an organiser). Separate from the community runs
// above — these are paid-events rows served off the club→organiser link.
async function getClubOrganiserEvents(slug: string): Promise<Event[]> {
  try {
    const res = await fetch(
      `${API_BASE}/api/v1/clubs/${encodeURIComponent(slug)}/organiser-events`,
      { next: { revalidate: 60 } },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as Event[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function splitEvents(events: ClubEvent[]): {
  nextEvent: ClubEvent | null;
  upcomingEvents: ClubEvent[];
  pastEvents: ClubEvent[];
} {
  const now = Date.now();
  const future: ClubEvent[] = [];
  const past: ClubEvent[] = [];
  for (const e of events) {
    const t = Date.parse(e.startTime);
    if (!Number.isFinite(t)) continue;
    if (t >= now) future.push(e);
    else past.push(e);
  }
  future.sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
  past.sort((a, b) => Date.parse(b.startTime) - Date.parse(a.startTime));
  const [nextEvent, ...upcomingEvents] = future;
  return {
    nextEvent: nextEvent || null,
    upcomingEvents,
    pastEvents: past,
  };
}

// Refresh the public page within 60s of any admin save.
export const revalidate = 60;

// ─── helpers ────────────────────────────────────────

function getInitial(name: string) {
  return (name.trim()[0] || '?').toUpperCase();
}

// ─── metadata ───────────────────────────────────────

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [club, events] = await Promise.all([
    getClub(slug).catch(() => null),
    getClubEvents(slug),
  ]);
  if (!club || !club.publishedAt) {
    return { title: 'Club not found', robots: { index: false, follow: false } };
  }

  const url = `https://www.endorfin.run/clubs/${club.slug}`;
  const title = `${club.name} — Running Club in ${club.city}`;

  // SEO best practice: description between 110-160 chars, front-loaded
  // with city + a sub-locality so SERP previews never truncate the value
  // prop. Pull distinct sub-localities from the past-events locations and
  // fall back to the description / subtitle / generic context as needed.
  const subLocalities = uniqueNeighborhoods(events).slice(0, 2);
  const localityPhrase =
    subLocalities.length > 0
      ? `Weekend runs in ${subLocalities.join(' and ')}`
      : `Run club based out of ${club.city}`;
  const membersPhrase =
    club.stats?.members && club.stats.members >= 100
      ? `${shortNum(club.stats.members)}+ members`
      : '';

  let description = `${club.name} — ${club.city}'s run club. ${localityPhrase}.`;
  if (membersPhrase) description += ` ${membersPhrase}.`;
  if (description.length < 110 && (club.description || club.subtitle)) {
    const extra = (club.description || club.subtitle || '').trim();
    description = `${description} ${extra}`.trim();
  }
  if (description.length > 160) {
    // Trim on word boundary, preserve a clean period.
    description = description.slice(0, 157).replace(/[\s.,;]+$/, '') + '…';
  }

  // `images` is deliberately omitted — Next's file convention at
  // opengraph-image.tsx auto-wires og:image + twitter:image to the
  // dynamic 1200x630 share card. Setting `images` here would override
  // that and point previews at the square logo instead.
  return {
    title,
    description,
    keywords: club.tags && club.tags.length > 0 ? club.tags.join(', ') : undefined,
    alternates: { canonical: url },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: 'Endorfin',
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

// Compact numeric formatter — turns 11205 → "11k", 2350 → "2.3k", <1000 → bare.
function shortNum(n: number): string {
  if (n < 1000) return String(n);
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${Math.round(n / 1000)}k`;
}

// Tier-1 Indian city → state lookup used to enrich PostalAddress
// (addressRegion) and SERP/AI locality context. Falls back to undefined
// when the city isn't known so we never emit a wrong region.
const CITY_TO_STATE: Record<string, string> = {
  Mumbai: 'Maharashtra',
  Thane: 'Maharashtra',
  'Navi Mumbai': 'Maharashtra',
  Pune: 'Maharashtra',
  Nagpur: 'Maharashtra',
  Nashik: 'Maharashtra',
  Bangalore: 'Karnataka',
  Bengaluru: 'Karnataka',
  Mysore: 'Karnataka',
  Mysuru: 'Karnataka',
  Hyderabad: 'Telangana',
  Chennai: 'Tamil Nadu',
  Coimbatore: 'Tamil Nadu',
  Delhi: 'Delhi',
  'New Delhi': 'Delhi',
  Gurgaon: 'Haryana',
  Gurugram: 'Haryana',
  Noida: 'Uttar Pradesh',
  Lucknow: 'Uttar Pradesh',
  Kolkata: 'West Bengal',
  Ahmedabad: 'Gujarat',
  Surat: 'Gujarat',
  Vadodara: 'Gujarat',
  Jaipur: 'Rajasthan',
  Jodhpur: 'Rajasthan',
  Udaipur: 'Rajasthan',
  Kochi: 'Kerala',
  Thiruvananthapuram: 'Kerala',
  Chandigarh: 'Chandigarh',
  Indore: 'Madhya Pradesh',
  Bhopal: 'Madhya Pradesh',
};

// Pull a deduped, deduped-by-primary-token list of neighborhoods/areas
// from the events list. Used for "Where we run" rendering, meta
// description and JSON-LD `areaServed` enrichment.
function uniqueNeighborhoods(events: ClubEvent[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const e of events) {
    const raw = (e.locationAddress || e.locationName || '').trim();
    if (!raw) continue;
    // Use the first comma segment as the canonical area label.
    const primary = raw.split(',')[0].trim();
    if (!primary) continue;
    const key = primary.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(primary);
  }
  return out;
}

// ─── page ───────────────────────────────────────────

export default async function ClubPage({ params }: PageProps) {
  const { slug } = await params;
  const token = await getSessionToken();
  const [club, events, organiserEvents, myMembership, userEmail, myReminders] = await Promise.all([
    getClub(slug).catch(() => null),
    getClubEvents(slug),
    getClubOrganiserEvents(slug),
    token
      ? clubsApi.getMyMembership(slug, token).catch(() => null)
      : Promise.resolve(null as MyMembership | null),
    getSessionEmail(),
    token
      ? remindersApi.list(token).catch(() => [] as Reminder[])
      : Promise.resolve([] as Reminder[]),
  ]);
  if (!club || !club.publishedAt) notFound();

  const { nextEvent, upcomingEvents, pastEvents } = splitEvents(events);
  const isAuthed = !!token;
  const reminderClubEventIds = new Set(
    myReminders.filter((r) => r.eventType === 'club_event').map((r) => r.eventId),
  );

  // Locality + activity context derived from existing event data so we
  // can enrich every metadata surface (JSON-LD, "Where we run" section,
  // FAQ answers) without needing new backend fields.
  const futureEvents = [nextEvent, ...upcomingEvents].filter(
    Boolean,
  ) as ClubEvent[];
  const neighborhoods = uniqueNeighborhoods(pastEvents);
  const totalRunsHosted = pastEvents.length;

  const faqs = clubFaqs(club, neighborhoods);

  const join = (
    <JoinClubButton
      slug={club.slug}
      clubName={club.name}
      joinForm={club.joinForm}
      requiresApproval={club.requiresApproval}
      isAuthed={isAuthed}
      myMembership={myMembership}
    />
  );

  return (
    // overflow-x-clip, not -hidden: hidden would turn <main> into a scroll
    // container and stop the side card from sticking. Bottom padding on
    // small screens keeps the footer clear of the fixed join bar.
    <main id="main-content" className="overflow-x-clip max-[960px]:pb-[76px]">
      <ClubIcons />
      <ClubJsonLd
        club={club}
        totalRunsHosted={totalRunsHosted}
        neighborhoods={neighborhoods}
      />
      <ClubBreadcrumbJsonLd club={club} />
      <ClubEventsJsonLd club={club} events={futureEvents} />
      <ClubFaqJsonLd qas={faqs} />
      <Header />
      <div className="club-profile">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="/clubs">Run clubs</a>
            <span aria-hidden="true">/</span>
            <span>{club.city}</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{club.name}</span>
          </nav>
          <Top club={club} />
          <PhotoMosaic photos={clubPhotos(pastEvents, futureEvents)} />

          <div className="cols">
            {/* The page reads like a run: a dashed route from START, one stop
                per section, ending at the finish-line block. */}
            <div className="route">
              <Stats club={club} />
              <About club={club} />
              <NextRun
                event={nextEvent}
                club={club}
                isAuthed={isAuthed}
                myMembership={myMembership}
                reminderEventIds={reminderClubEventIds}
              />
              {upcomingEvents.length > 0 && (
                <div className="sec">
                  <UpcomingList
                    events={upcomingEvents}
                    slug={club.slug}
                    clubName={club.name}
                    joinForm={club.joinForm}
                    requiresApproval={club.requiresApproval}
                    isAuthed={isAuthed}
                    myMembership={myMembership}
                    reminderEventIds={reminderClubEventIds}
                  />
                </div>
              )}
              {organiserEvents.length > 0 && (
                <div className="sec">
                  <OrganiserEvents events={organiserEvents} />
                </div>
              )}
              {pastEvents.length > 0 && <PreviousRuns events={pastEvents} />}
              {club.isClaimed && <ChatTeaser club={club} />}
              <CommentsSay events={pastEvents} />
              <BrandsStrip collaborations={club.collaborations} />
              {(club.coaches ?? []).length > 0 && (
                <div className="sec">
                  <Coaches coaches={club.coaches} />
                </div>
              )}
              {club.admins.length > 0 && <LedBy admins={club.admins} />}
              <Faq qas={faqs} />
              {!club.isClaimed && !myMembership?.role && (
                <section className="sec">
                  <div className="claim">
                    <div>
                      <b>Do you run {club.name}?</b>
                      <span>Claim this page to approve members, post runs and chat with your club.</span>
                    </div>
                    <ClaimClubLink
                      slug={club.slug}
                      clubName={club.name}
                      isAuthed={isAuthed}
                      userEmail={userEmail}
                    />
                  </div>
                </section>
              )}
            </div>

            <SideCard club={club} nextEvent={nextEvent} join={join} />
          </div>

          <Finish club={club} />
        </div>

        <div className="mbar">
          {join}
          <a className="btn btn-jet" href={appHref(club.slug, 'club_bar')} rel="nofollow">
            <Icon id="i-phone" />Get the app
          </a>
        </div>
      </div>
      <Footer />
    </main>
  );
}

// ─── JSON-LD ─────────────────────────────────────────

function ClubJsonLd({
  club,
  totalRunsHosted,
  neighborhoods,
}: {
  club: Club;
  totalRunsHosted: number;
  neighborhoods: string[];
}) {
  const url = `https://www.endorfin.run/clubs/${club.slug}`;
  // WhatsApp invite links are ephemeral (they rotate / expire) and carry
  // no entity-disambiguation value for the Knowledge Graph. Only
  // Instagram + Strava belong in sameAs.
  const sameAs = [club.instagramUrl, club.stravaUrl].filter(Boolean);

  // Prefer the longer description for AI/LLM citation quality; fall back
  // to the one-line subtitle only if description is empty.
  const description = (club.description || club.subtitle || '').trim() || undefined;

  const addressRegion = CITY_TO_STATE[club.city];

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SportsClub',
    name: club.name,
    url,
    description,
    sport: 'Running',
    address: {
      '@type': 'PostalAddress',
      addressLocality: club.city,
      ...(addressRegion ? { addressRegion } : {}),
      addressCountry: 'IN',
    },
  };
  if (club.logoUrl) {
    data.logo = { '@type': 'ImageObject', url: club.logoUrl };
    data.image = club.logoUrl;
  }
  if (club.establishedYear) {
    data.foundingDate = String(club.establishedYear);
  }
  if (sameAs.length > 0) {
    data.sameAs = sameAs;
  }
  if (club.stats?.members) {
    // `numberOfMembers` is the semantically correct property for a club's
    // community size on Organization/SportsClub. `numberOfEmployees`
    // (previously used) implies paid staff and was a misuse.
    data.numberOfMembers = {
      '@type': 'QuantitativeValue',
      value: club.stats.members,
    };
  }
  if (totalRunsHosted > 0) {
    // Cumulative event count strengthens the "active entity" signal AI
    // assistants use to score citation candidates.
    data.event = {
      '@type': 'QuantitativeValue',
      value: totalRunsHosted,
      description: 'runs hosted',
    };
  }
  if (club.tags && club.tags.length > 0) {
    data.keywords = club.tags.join(', ');
  }
  // `member` aggregates the run-lead roster (admins) and the curated
  // coach/trainer profiles into Person entities — both are people the
  // Knowledge Graph can associate with this club.
  const members: Record<string, unknown>[] = [];
  if (club.admins && club.admins.length > 0) {
    for (const a of club.admins) {
      if (!a.name) continue;
      const member: Record<string, unknown> = { '@type': 'Person', name: a.name };
      const memberSameAs = [a.instagramUrl, a.stravaUrl, a.whatsappUrl].filter(Boolean);
      if (memberSameAs.length > 0) member.sameAs = memberSameAs;
      if (a.role) member.jobTitle = a.role;
      members.push(member);
    }
  }
  if (club.coaches && club.coaches.length > 0) {
    for (const c of club.coaches) {
      if (!c.name) continue;
      const member: Record<string, unknown> = { '@type': 'Person', name: c.name };
      if (c.instagramUrl) member.sameAs = [c.instagramUrl];
      if (c.designation) member.jobTitle = c.designation;
      if (c.experience) member.description = c.experience;
      if (c.photos && c.photos.length > 0) member.image = c.photos[0];
      members.push(member);
    }
  }
  if (members.length > 0) data.member = members;
  // Locality coverage — surface the distinct neighborhoods this club
  // operates in via `areaServed` so map-aware AI assistants and
  // Google's Knowledge Graph see the club as locally relevant without
  // needing a visual section on the page. Cap at 8 to keep the
  // structured-data payload tight.
  if (neighborhoods.length > 0) {
    data.areaServed = neighborhoods.slice(0, 8).map((n) => ({
      '@type': 'Place',
      name: n,
      address: {
        '@type': 'PostalAddress',
        addressLocality: club.city,
        ...(addressRegion ? { addressRegion } : {}),
        addressCountry: 'IN',
      },
    }));
  }
  // Recency signals — AI assistants (Perplexity, Google AIO, Bing
  // Copilot) all rank by freshness; we already have the timestamps on
  // every Club row, so emit them.
  if (club.publishedAt) data.datePublished = club.publishedAt;
  if (club.updatedAt) data.dateModified = club.updatedAt;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

// One JSON-LD block per upcoming event so each future run is eligible
// for Google's Event rich-result carousel. Past events are deliberately
// excluded — Google demotes Events whose date has passed.
function ClubEventsJsonLd({
  club,
  events,
}: {
  club: Club;
  events: ClubEvent[];
}) {
  if (events.length === 0) return null;
  const clubUrl = `https://www.endorfin.run/clubs/${club.slug}`;
  const addressRegion = CITY_TO_STATE[club.city];

  return (
    <>
      {events.map((e) => {
        // Map the API event-type taxonomy to the most specific
        // Schema.org type that's still indexable by Google:
        //   workshop → EducationEvent
        //   social   → SocialEvent
        //   anything else (run / race / meetup / cross-train) → SportsEvent
        const t = e.eventType as string;
        const schemaType =
          t === 'club_workshop'
            ? 'EducationEvent'
            : t === 'club_social'
              ? 'SocialEvent'
              : 'SportsEvent';

        const item: Record<string, unknown> = {
          '@context': 'https://schema.org',
          '@type': schemaType,
          name: e.title,
          startDate: e.startTime,
          eventStatus: 'https://schema.org/EventScheduled',
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          organizer: {
            '@type': 'SportsClub',
            name: club.name,
            url: clubUrl,
          },
        };
        if (e.endTime) item.endDate = e.endTime;
        if (e.description) item.description = e.description;
        if (e.coverImageUrl) item.image = e.coverImageUrl;
        item.location = eventPlaceJsonLd({
          locationName: e.locationName,
          locationAddress: e.locationAddress,
          city: club.city,
          region: addressRegion,
        });
        if (schemaType === 'SportsEvent') {
          item.sport = 'Running';
        }
        // Free events — explicit `Offer` with price 0 unlocks the
        // "Free" badge in event rich results.
        item.offers = {
          '@type': 'Offer',
          price: 0,
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
          url: clubUrl,
        };

        return (
          <script
            key={e.id}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
          />
        );
      })}
    </>
  );
}

// 2-3 Q&A pairs that directly answer the high-intent queries this page
// can realistically rank for. Google restricted FAQ rich results to
// gov/healthcare in Aug 2023, but AI assistants (Perplexity, ChatGPT
// Browse, Bing Copilot) still extract answers from FAQPage markup.
type Qa = { q: string; a: string };

// One list feeds both the FAQ markup for search engines and the FAQ section
// people see — Google ignores FAQ markup whose text is not on the page.
function clubFaqs(club: Club, neighborhoods: string[]): Qa[] {
  const qas: Qa[] = [];

  // Where do they meet?
  const where =
    neighborhoods.length > 0
      ? `${club.name} meets at venues across ${club.city} including ${neighborhoods.slice(0, 3).join(', ')}.`
      : `${club.name} meets in and around ${club.city} for weekend community runs.`;
  qas.push({ q: `Where does ${club.name} meet?`, a: where });

  // What do they do after runs?
  if (club.postRunActivities && club.postRunActivities.length > 0) {
    qas.push({
      q: `What activities does ${club.name} organise after runs?`,
      a: `Post-run activities include ${club.postRunActivities
        .slice(0, 5)
        .join(', ')}.`,
    });
  }

  // How do I join? Describes what the "Join club" button really does; the
  // club's own channels are offered as a second route, not as the result.
  const channels: string[] = [];
  if (club.whatsappUrl) channels.push('WhatsApp');
  if (club.instagramUrl) channels.push('Instagram');
  if (club.stravaUrl) channels.push('Strava');
  const alsoOn =
    channels.length > 0
      ? ` You can also find the club on ${new Intl.ListFormat('en', { type: 'disjunction' }).format(channels)}.`
      : '';
  qas.push({
    q: `How do I join ${club.name}?`,
    a:
      (club.requiresApproval
        ? 'Tap "Join club" on this page and sign in to Endorfin. Your request goes to the organiser, and you get an email once it is approved.'
        : 'Tap "Join club" on this page and sign in to Endorfin. You are in straight away.') +
      ' Joining is free.' +
      alsoOn,
  });

  return qas;
}

function ClubFaqJsonLd({ qas }: { qas: Qa[] }) {
  if (qas.length === 0) return null;

  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qas.map((p) => ({
      '@type': 'Question',
      name: p.q,
      acceptedAnswer: { '@type': 'Answer', text: p.a },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

function ClubBreadcrumbJsonLd({ club }: { club: Club }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.endorfin.run/' },
      { '@type': 'ListItem', position: 2, name: 'Run Clubs', item: 'https://www.endorfin.run/clubs' },
      {
        '@type': 'ListItem',
        position: 3,
        name: club.name,
        item: `https://www.endorfin.run/clubs/${club.slug}`,
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

// ─── sections ────────────────────────────────────────

const TZ = 'Asia/Kolkata';
const SITE = 'https://www.endorfin.run';

function fmtIst(iso: string, opts: Intl.DateTimeFormatOptions): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { timeZone: TZ, ...opts }).format(d);
}

// Smart app link (middleware.ts): a phone goes straight to its store, and
// `src` arrives as the Play Store install referrer. Links to it carry
// rel="nofollow": for a crawler it is only a redirect to the home page.
function appHref(slug: string, src: string) {
  return `/get?src=${src}&club=${encodeURIComponent(slug)}`;
}

function Icon({ id }: { id: string }) {
  return <svg className="ic" aria-hidden="true"><use href={`#${id}`} /></svg>;
}

// "Get the app" behaves differently by screen: on a phone it opens the store,
// on desktop it points at the QR card in the side column.
function GetAppLink({
  slug,
  src,
  className,
  children,
}: {
  slug: string;
  src: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <a className={`${className ?? ''} only-desktop`} href="#get-app">{children}</a>
      <a className={`${className ?? ''} only-mobile`} href={appHref(slug, src)} rel="nofollow">{children}</a>
    </>
  );
}

function StoreLinks() {
  return (
    <div className="stores">
      <a className="store" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download Endorfin on the App Store">
        <svg aria-hidden="true"><use href="#i-apple" /></svg>App Store
      </a>
      <a className="store" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Get Endorfin on Google Play">
        <svg aria-hidden="true"><use href="#i-google-play" /></svg>Google Play
      </a>
    </div>
  );
}

// Every photo the club has: past runs first (flyer, then recap photos), then
// flyers of runs still to come.
function clubPhotos(past: ClubEvent[], future: ClubEvent[]): MosaicPhoto[] {
  const seen = new Set<string>();
  const out: MosaicPhoto[] = [];
  const add = (src: string | null | undefined, alt: string) => {
    if (!src || seen.has(src)) return;
    seen.add(src);
    out.push({ src, alt });
  };
  for (const e of past) {
    add(e.coverImageUrl, e.title);
    for (const p of e.recap?.photos ?? []) add(p.url, p.captionTitle || e.title);
  }
  for (const e of future) add(e.coverImageUrl, e.title);
  return out;
}

function ClubName({ name, isVerified }: { name: string; isVerified: boolean }) {
  const tick = isVerified ? (
    <svg className="tick" role="img" aria-label="Verified club"><use href="#i-verified" /></svg>
  ) : null;
  // "Club name | Area" reads as two parts; phones put the area on its own line.
  const [head, ...rest] = name.split('|').map((part) => part.trim());
  if (rest.length > 0 && head) {
    return (
      <h1>
        {head} <span className="bar">|</span>{' '}
        <span className="name-tail">{rest.join(' | ')}{tick}</span>
      </h1>
    );
  }
  // Keep the tick glued to the last word so it never wraps alone.
  const words = name.trim().split(/\s+/);
  const last = words.pop();
  return (
    <h1>
      {words.join(' ')}{words.length > 0 ? ' ' : ''}
      <span className="nowrap">{last}{tick}</span>
    </h1>
  );
}

function Top({ club }: { club: Club }) {
  const members = club.stats?.members ?? 0;
  return (
    <section className="top">
      <div className="ident">
        {club.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="logo-sticker" src={club.logoUrl} alt={`${club.name} logo`} width={184} height={184} />
        )}
        <div>
          {club.kicker && <p className="kicker">{club.kicker}</p>}
          <ClubName name={club.name} isVerified={club.isVerified} />
          <div className="sub-line">
            {club.subtitle && <span className="marker">{club.subtitle}</span>}
            <div className="meta">
              <span><Icon id="i-pin" />{club.city}</span>
              {members > 0 && (
                <span><Icon id="i-people" />{members.toLocaleString('en-IN')} members</span>
              )}
              {club.requiresApproval && (
                <span><Icon id="i-lock" />Organiser approves requests</span>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="socials">
        <a className="icon-btn" href={`${SITE}/clubs/${club.slug}`} aria-label="Share">
          <svg aria-hidden="true"><use href="#i-share" /></svg>
        </a>
        {club.whatsappUrl && (
          <a className="icon-btn" data-brand="whatsapp" href={club.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp group">
            <svg aria-hidden="true"><use href="#i-whatsapp" /></svg>
          </a>
        )}
        {club.instagramUrl && (
          <a className="icon-btn" data-brand="instagram" href={club.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <svg aria-hidden="true"><use href="#i-instagram" /></svg>
          </a>
        )}
        {club.stravaUrl && (
          <a className="icon-btn" data-brand="strava" href={club.stravaUrl} target="_blank" rel="noopener noreferrer" aria-label="Strava club">
            <svg aria-hidden="true"><use href="#i-strava" /></svg>
          </a>
        )}
      </div>
    </section>
  );
}

function Stats({ club }: { club: Club }) {
  const s = club.stats;
  // Only render tiles whose value is meaningful (> 0). If nothing
  // qualifies, skip the section so the route has no empty stop.
  const tiles = [
    { v: s.members, l: 'Members', icon: 'i-people' },
    { v: s.runsThisMonth, l: 'Runs this month', icon: 'i-shoe' },
    { v: s.kmThisMonth, l: 'KM this month', icon: 'i-route' },
    { v: s.yearsRunning, l: 'Years running', icon: 'i-cal' },
  ].filter((t) => t.v > 0);

  if (tiles.length === 0) return null;

  return (
    <section className="sec">
      <div className="stats" data-n={tiles.length} aria-label="Club stats">
        {tiles.map((t) => (
          <div className="stat" key={t.l}>
            <div className="stat-ic"><Icon id={t.icon} /></div>
            <div>
              <b>{t.v.toLocaleString('en-IN')}</b>
              <span>{t.l}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function About({ club }: { club: Club }) {
  const paragraphs = (club.description || '').split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const after = club.postRunActivities ?? [];
  if (paragraphs.length === 0 && after.length === 0 && club.tags.length === 0) return null;
  return (
    <section className="sec about">
      <h2>
        About the <span className="sq">club</span>
        {club.establishedYear && <small>Since {club.establishedYear}</small>}
      </h2>
      {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      {after.length > 0 && (
        <>
          <p className="label">After the run</p>
          <div className="chips">
            {after.map((a) => (
              <span className="after" key={a}><i />{a.charAt(0).toUpperCase() + a.slice(1)}</span>
            ))}
          </div>
        </>
      )}
      {club.tags.length > 0 && (
        <>
          <p className="label">Tags</p>
          <div className="chips">
            {club.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
          </div>
        </>
      )}
    </section>
  );
}

function RunCard({ event, latest }: { event: ClubEvent; latest: boolean }) {
  const image = runImage(event);
  const summary = event.recap?.summary || event.description;
  const date = fmtIst(event.startTime, { weekday: 'short', day: 'numeric', month: 'short' });
  return (
    <article className={`run${latest ? ' latest' : ''}${image ? '' : ' no-img'}`}>
      {image && (
        <div className="run-img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={event.title} loading="lazy" />
          <span className="run-date">{date}</span>
        </div>
      )}
      <div className="run-body">
        {latest && <span className="badge-new">LATEST</span>}
        {!image && <span className="run-date">{date}</span>}
        <h3>{event.title}</h3>
        {summary && <p>{summary}</p>}
        <RunFacts event={event} />
      </div>
      {hasExtraMedia(event) && event.recap && (
        <div className="run-gallery">
          <RunGallery photos={event.recap.photos} videos={event.recap.videos} />
        </div>
      )}
    </article>
  );
}

const RUN_CARDS = 5;

function PreviousRuns({ events }: { events: ClubEvent[] }) {
  return (
    <section className="sec">
      <h2>
        Previous <span className="sq">runs</span>{' '}
        <small>{events.length} {events.length === 1 ? 'run' : 'runs'}</small>
      </h2>
      <div className="runs">
        {events.slice(0, RUN_CARDS).map((e, i) => <RunCard key={e.id} event={e} latest={i === 0} />)}
      </div>
      <PreviousRunsList events={events.slice(RUN_CARDS)} />
    </section>
  );
}

// Teaser for the members-only club chat. Only on claimed clubs: an unclaimed
// club has nobody to approve members, so there is no chat to promise.
function ChatTeaser({ club }: { club: Club }) {
  return (
    <section className="sec hot">
      <div className="chat">
        <div>
          <h3>Every run starts<br /><b>in the club chat.</b></h3>
          <p>Members plan runs, share photos and find a pace buddy in the club chat. It lives in the Endorfin app.</p>
          <GetAppLink slug={club.slug} src="club_chat" className="btn btn-primary">
            <Icon id="i-phone" />Get the app
          </GetAppLink>
        </div>
        {/* Decorative, blurred placeholders — not real messages. */}
        <div className="bubbles" aria-hidden="true">
          <div className="bub" />
          <div className="bub" />
          <div className="bub" />
        </div>
        <span className="lock"><Icon id="i-lock" />Members only, in the app</span>
      </div>
    </section>
  );
}

// ponytail: word list, not sentiment analysis. It keeps scraped complaints
// (refunds, support tickets) off a club's page; swap for moderation flags on
// the comment rows if this ever lets one through.
const NOT_A_TESTIMONIAL = /refund|customer (support|care|service)|complain|defective|scam|fraud|worst|pathetic|no response/i;

// A quote worth showing: not a complaint, not a question ("how to register?"),
// and more than a row of @mentions.
function isTestimonial(text: string | null | undefined): boolean {
  if (!text || NOT_A_TESTIMONIAL.test(text) || text.includes('?')) return false;
  return text.replace(/@[\w.]+/g, '').trim().length > 0;
}

function CommentsSay({ events }: { events: ClubEvent[] }) {
  // One standout comment per run: prefer comments with real text (20+
  // characters), most liked first; fall back to a short/emoji one only when
  // the run has nothing longer.
  const MIN_TEXT_LEN = 20;
  const quotes: { text: string; user: string | null; from: string }[] = [];
  for (const e of events) {
    const nonEmpty = (e.topComments ?? []).filter((c) => isTestimonial(c.text));
    if (nonEmpty.length === 0) continue;
    const substantive = nonEmpty.filter((c) => (c.text || '').trim().length >= MIN_TEXT_LEN);
    const pool = substantive.length > 0 ? substantive : nonEmpty;
    const top = [...pool].sort((a, b) => (b.likes || 0) - (a.likes || 0))[0];
    if (!top || !top.text) continue;
    quotes.push({ text: top.text.trim(), user: top.user || null, from: e.title });
    if (quotes.length >= 5) break;
  }
  if (quotes.length === 0) return null;

  return (
    <section className="sec">
      <h2>What people are <span className="sq">saying</span></h2>
      <div className="says">
        {quotes.map((q, i) => (
          <blockquote className="say" key={i}>
            <q>{q.text}</q>
            <footer>{q.user && <><b>@{q.user}</b> · </>}{q.from}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

const PARTNER_CARDS = 8;

function BrandsStrip({ collaborations }: { collaborations: Club['collaborations'] }) {
  if (!collaborations || collaborations.length === 0) return null;
  // De-dupe by brand name (some brands appear at multiple posts); keep the
  // most recent evidence link per brand.
  const seen = new Map<string, { name: string; role: string | null; href: string | null }>();
  for (const c of collaborations) {
    const key = c.brandName.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.set(key, { name: c.brandName, role: c.role, href: c.evidencePostUrl });
  }
  // Partners with a known role lead; a long tail folds into name chips.
  const list = Array.from(seen.values()).sort((a, b) => Number(!a.role) - Number(!b.role));
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <section className="sec">
      <h2>
        Brand <span className="sq">collaborations</span>{' '}
        <small>{list.length} {list.length === 1 ? 'partner' : 'partners'}</small>
      </h2>
      <div className="partners">
        {list.slice(0, PARTNER_CARDS).map((b) => {
          const inner = (
            <>
              <div className="partner-mono" aria-hidden="true">{getInitial(b.name)}</div>
              <b>{b.name}</b>
              <span>{cap(b.role || 'Partner')}</span>
            </>
          );
          return b.href ? (
            <a key={b.name} className="partner" href={b.href} target="_blank" rel="noopener noreferrer">{inner}</a>
          ) : (
            <div key={b.name} className="partner">{inner}</div>
          );
        })}
      </div>
      {list.length > PARTNER_CARDS && (
        <div className="pchips">
          {list.slice(PARTNER_CARDS).map((b) => {
            const inner = (
              <>
                {b.name}
                {b.role && <small> · {b.role}</small>}
              </>
            );
            return b.href ? (
              <a key={b.name} className="pchip" href={b.href} target="_blank" rel="noopener noreferrer">{inner}</a>
            ) : (
              <span key={b.name} className="pchip">{inner}</span>
            );
          })}
        </div>
      )}
    </section>
  );
}

function LedBy({ admins }: { admins: ClubAdminPerson[] }) {
  return (
    <section className="sec">
      <h2>Led <span className="sq">by</span></h2>
      <div className="leds">
        {admins.map((admin, i) => (
          <div className="led" key={i}>
            {admin.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={admin.avatarUrl} alt="" width={104} height={104} loading="lazy" referrerPolicy="no-referrer" />
            ) : (
              <span className="led-initial" aria-hidden="true">{getInitial(admin.name)}</span>
            )}
            <div>
              <b>{admin.name}</b>
              {admin.role && <span>{admin.role}</span>}
            </div>
            {admin.whatsappUrl && (
              <a className="icon-btn sm" data-brand="whatsapp" href={admin.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={`${admin.name} on WhatsApp`}>
                <svg aria-hidden="true"><use href="#i-whatsapp" /></svg>
              </a>
            )}
            {admin.instagramUrl && (
              <a className="icon-btn sm" data-brand="instagram" href={admin.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`${admin.name} on Instagram`}>
                <svg aria-hidden="true"><use href="#i-instagram" /></svg>
              </a>
            )}
            {admin.stravaUrl && (
              <a className="icon-btn sm" data-brand="strava" href={admin.stravaUrl} target="_blank" rel="noopener noreferrer" aria-label={`${admin.name} on Strava`}>
                <svg aria-hidden="true"><use href="#i-strava" /></svg>
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Faq({ qas }: { qas: Qa[] }) {
  if (qas.length === 0) return null;
  return (
    <section className="sec">
      <h2>Good to <span className="sq">know</span></h2>
      <div className="rows faq">
        {qas.map((qa, i) => (
          <details key={qa.q} open={i === 0}>
            <summary>{qa.q}</summary>
            <p>{qa.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// Sticky desktop column: the join action plus the app prompt. Hidden on
// phones, where the bottom bar does the same job.
function SideCard({
  club,
  nextEvent,
  join,
}: {
  club: Club;
  nextEvent: ClubEvent | null;
  join: React.ReactNode;
}) {
  return (
    <aside className="side" id="get-app">
      <div className="card">
        {nextEvent ? (
          <>
            <div className="when">
              <i />
              Next run · {fmtIst(nextEvent.startTime, { weekday: 'short', day: 'numeric', month: 'short' })},{' '}
              {fmtIst(nextEvent.startTime, { hour: 'numeric', minute: '2-digit', hour12: true })}
            </div>
            <h3>{nextEvent.title}</h3>
            <p className="where">{nextEvent.locationAddress || nextEvent.locationName || club.city}</p>
          </>
        ) : (
          <>
            <h3>{club.name}</h3>
            <p className="where">Run club in {club.city}</p>
          </>
        )}
        {join}
        <p className="fine">
          Free to join{club.requiresApproval ? ' · the organiser approves requests' : ''}
        </p>
        <div className="or">Better on your phone</div>
        <div className="qr-row">
          <div className="qr"><AppQr slug={club.slug} src="club_side_qr" /></div>
          <div>
            <b>Scan to get the Endorfin app</b>
            <ul className="ticks">
              <li><Icon id="i-check" />RSVP in one tap</li>
              <li><Icon id="i-check" />Reminders before each run</li>
              <li><Icon id="i-check" />{club.isClaimed ? 'Chat with the club' : 'Track your runs'}</li>
            </ul>
          </div>
        </div>
        <StoreLinks />
      </div>
    </aside>
  );
}

function Finish({ club }: { club: Club }) {
  return (
    <section className="finish">
      <div className="checker" aria-hidden="true" />
      <div className="finish-in">
        <div>
          <p className="kicker">Finish line</p>
          <h2>
            Get run reminders.<br />
            <span>Join the club.</span>
          </h2>
          <p>Install Endorfin to RSVP to {club.name} runs, get reminders, and track your training.</p>
          <div className="actions">
            <a className="btn" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download Endorfin on the App Store">
              <svg className="btn-icon" aria-hidden="true"><use href="#i-apple" /></svg>App Store
            </a>
            <a className="btn btn-primary" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Get Endorfin on Google Play">
              <svg className="btn-icon" aria-hidden="true"><use href="#i-google-play" /></svg>Google Play
            </a>
          </div>
        </div>
        <div className="qr">
          <AppQr slug={club.slug} src="club_finish_qr" />
          <small>Scan with your phone</small>
        </div>
      </div>
    </section>
  );
}
