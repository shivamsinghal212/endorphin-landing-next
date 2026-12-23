import { istDate, safeEndDate } from '@/lib/event-schema';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ReminderButton } from '@/components/ReminderButton';
import ShareEventButton from '@/components/ShareEventButton';
import { getClub, type Club } from '@/lib/admin-api';
import { clubsApi, remindersApi, type MyMembership, type Reminder } from '@/lib/api';
import { getSessionToken } from '@/lib/session';
import { eventPlaceJsonLd } from '@/lib/event-seo';
import type { ClubEvent } from '../../../page';
import { RsvpButton } from '../../rsvp-button';
import { ClubIcons } from '../../club-icons';
import { AppPrompt, Finish, GetAppLink, Icon, appHref } from '../../app-prompts';
import '../../club-profile.css';
import './event-detail.css';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://api.endorfin.run';
const SITE = 'https://www.endorfin.run';
const TZ = 'Asia/Kolkata';

interface PageProps {
  params: Promise<{ slug: string; eventSlug: string }>;
}

const EVENT_TYPE_LABEL: Record<string, string> = {
  club_run: 'Run',
  club_race: 'Race',
  club_workshop: 'Workshop',
  club_social: 'Social',
  club_meetup: 'Meetup',
  club_cross_train: 'Cross-train',
  race_event: 'Race',
};

/**
 * Fetch a single club event by slug (or UUID) from the public endpoint.
 * One quiet retry absorbs a Railway cold start; any other failure resolves
 * to null so the page 404s rather than throwing.
 */
async function fetchClubEvent(
  slug: string,
  eventIdent: string,
): Promise<ClubEvent | null> {
  const url = `${API_BASE}/api/v1/clubs/${encodeURIComponent(slug)}/events/${encodeURIComponent(eventIdent)}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { next: { revalidate: 60 } });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`status ${res.status}`);
      return (await res.json()) as ClubEvent;
    } catch (err) {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      console.error(`[club-event] fetch failed for ${slug}/${eventIdent}:`, err);
      return null;
    }
  }
  return null;
}

function fmtIn(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { timeZone: TZ, ...opts }).format(d);
}

const fmtDate = (iso: string | null | undefined) =>
  fmtIn(iso, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = (iso: string | null | undefined) =>
  fmtIn(iso, { hour: 'numeric', minute: '2-digit', hour12: true });

function canonicalUrl(clubSlug: string, event: ClubEvent): string {
  return `${SITE}/clubs/${clubSlug}/events/${event.slug || event.id}`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, eventSlug } = await params;
  const [club, event] = await Promise.all([
    getClub(slug).catch(() => null),
    fetchClubEvent(slug, eventSlug),
  ]);
  if (!club || !event) {
    return { title: 'Event not found', robots: { index: false, follow: false } };
  }

  const url = canonicalUrl(club.slug, event);
  const dateLabel = fmtDate(event.startTime);
  const timeLabel = fmtTime(event.startTime);
  const where = event.locationName || club.city;
  const title = `${event.title} — ${club.name}`;
  const description =
    (event.description?.trim().slice(0, 155) ||
      `Join ${club.name} for ${event.title} on ${dateLabel}${timeLabel ? `, ${timeLabel}` : ''}${where ? ` in ${where}` : ''}. RSVP free on Endorfin.`).trim();

  // og:image / twitter:image are auto-wired by the sibling opengraph-image.tsx.
  return {
    title,
    description,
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
    twitter: { card: 'summary_large_image', title, description },
  };
}

function EventJsonLd({ club, event }: { club: Club; event: ClubEvent }) {
  const url = canonicalUrl(club.slug, event);
  const t = event.eventType as string;
  const schemaType =
    t === 'club_workshop'
      ? 'EducationEvent'
      : t === 'club_social'
        ? 'SocialEvent'
        : 'SportsEvent';

  const item: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: event.title,
    startDate: istDate(event.startTime),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url,
    organizer: { '@type': 'SportsClub', name: club.name, url: `${SITE}/clubs/${club.slug}` },
    offers: {
      '@type': 'Offer',
      price: 0,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url,
    },
  };
  if (event.endTime) item.endDate = safeEndDate(event.startTime, event.endTime);
  if (event.description) item.description = event.description;
  if (event.coverImageUrl) item.image = event.coverImageUrl;
  if (schemaType === 'SportsEvent') item.sport = 'Running';
  item.location = eventPlaceJsonLd({
    locationName: event.locationName,
    locationAddress: event.locationAddress,
    city: club.city,
  });

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Clubs', item: `${SITE}/clubs` },
      { '@type': 'ListItem', position: 3, name: club.name, item: `${SITE}/clubs/${club.slug}` },
      { '@type': 'ListItem', position: 4, name: event.title, item: url },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, '\\u003c') }}
      />
    </>
  );
}

export default async function ClubEventPage({ params }: PageProps) {
  const { slug, eventSlug } = await params;
  const token = await getSessionToken();

  const [club, event, myMembership, myReminders] = await Promise.all([
    getClub(slug).catch(() => null),
    fetchClubEvent(slug, eventSlug),
    token
      ? clubsApi.getMyMembership(slug, token).catch(() => null)
      : Promise.resolve(null as MyMembership | null),
    token
      ? remindersApi.list(token).catch(() => [] as Reminder[])
      : Promise.resolve([] as Reminder[]),
  ]);

  if (!club || !club.publishedAt || !event) notFound();

  const isAuthed = !!token;
  const reminderIsSet = myReminders.some(
    (r) => r.eventType === 'club_event' && r.eventId === event.id,
  );
  const isRace = event.eventType === 'race_event';
  const typeLabel = EVENT_TYPE_LABEL[event.eventType as string] || 'Run';
  const titleClean = event.title.trim().replace(/[.!?…]+$/, '');
  const dateLabel = fmtDate(event.startTime);
  const timeLabel = fmtTime(event.startTime);
  const shareDateLabel = [dateLabel, timeLabel].filter(Boolean).join(' · ');
  const url = canonicalUrl(club.slug, event);
  const members = club.stats?.members ?? 0;
  const paragraphs = (event.description || '').split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const place = [event.locationName, event.locationAddress].filter(Boolean).join(', ');

  // Up to four tiles; ones without a value are left out.
  const facts = [
    { icon: 'i-cal', value: fmtIn(event.startTime, { weekday: 'short', day: 'numeric', month: 'short' }), label: 'Date' },
    { icon: 'i-shoe', value: timeLabel, label: 'Start' },
    { icon: 'i-route', value: event.distanceKm ? `${event.distanceKm} km` : '', label: 'Distance' },
    { icon: 'i-people', value: event.goingCount > 0 ? String(event.goingCount) : '', label: 'Going' },
  ].filter((f) => f.value);

  // Rendered twice (side card on desktop, bottom bar on phones); races are
  // ticketed elsewhere, so they have no RSVP.
  const rsvp = isRace ? null : (
    <RsvpButton
      slug={club.slug}
      clubName={club.name}
      eventId={event.id}
      joinForm={club.joinForm}
      requiresApproval={club.requiresApproval}
      isAuthed={isAuthed}
      myMembership={myMembership}
      variant="primary"
    />
  );

  return (
    // overflow-x-clip, not -hidden: hidden would turn <main> into a scroll
    // container and stop the side card from sticking. Bottom padding on
    // small screens keeps the footer clear of the fixed bar.
    <main id="main-content" className="overflow-x-clip max-[960px]:pb-[76px]">
      <ClubIcons />
      <EventJsonLd club={club} event={event} />
      <Header />

      <div className="club-profile">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/clubs">Run clubs</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/clubs/${club.slug}`}>{club.name}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{titleClean}</span>
          </nav>

          <section className="ev-top">
            <span className="pill">{typeLabel}</span>
            <h1>{titleClean}</h1>
            <div className="sub-line">
              <span className="marker">{[dateLabel, timeLabel].filter(Boolean).join(' · ')}</span>
              <Link className="ev-host" href={`/clubs/${club.slug}`}>
                {club.logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={club.logoUrl} alt="" width={56} height={56} />
                )}
                <span>
                  by <b>{club.name}</b>
                </span>
                {club.isVerified && (
                  <svg className="tick" role="img" aria-label="Verified club"><use href="#i-verified" /></svg>
                )}
              </Link>
            </div>
            <div className="actions">
              <ReminderButton
                eventType="club_event"
                eventId={event.id}
                eventStartTime={event.startTime}
                eventTitle={event.title}
                initialIsSet={reminderIsSet}
                isAuthed={isAuthed}
              />
              <ShareEventButton
                url={url}
                title={event.title}
                dateLabel={shareDateLabel}
                locationLabel={event.locationName}
                clubName={club.name}
                eventSlug={event.slug || event.id}
                source="event_page"
              />
            </div>
          </section>

          {event.coverImageUrl && (
            // Flyers are usually tall posters: show the whole poster, with a
            // blurred copy of itself filling the sides.
            <div className="ev-flyer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ev-flyer-bg" src={event.coverImageUrl} alt="" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="ev-flyer-fg"
                src={event.coverImageUrl}
                alt={event.title}
                width={1200}
                height={1500}
                fetchPriority="high"
              />
              <div className="cal" aria-hidden="true">
                <em>{fmtIn(event.startTime, { weekday: 'short' })}</em>
                <b>{fmtIn(event.startTime, { day: 'numeric' })}</b>
                <span>{fmtIn(event.startTime, { month: 'short' })}</span>
              </div>
            </div>
          )}

          <div className="cols">
            <div className="route">
              <section className="sec">
                <div className="stats" data-n={facts.length} aria-label="Event details">
                  {facts.map((f) => (
                    <div className="stat" key={f.label}>
                      <div className="stat-ic"><Icon id={f.icon} /></div>
                      <div>
                        <b>{f.value}</b>
                        <span>{f.label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {paragraphs.length > 0 && (
                <section className="sec about">
                  <h2>What to expect</h2>
                  {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                </section>
              )}

              {place && (
                <section className="sec hot">
                  <h2>Where to meet</h2>
                  <div className="ev-where">
                    <div className="stat-ic"><Icon id="i-pin" /></div>
                    <div>
                      <b>{event.locationName || event.locationAddress}</b>
                      {event.locationName && event.locationAddress && <span>{event.locationAddress}</span>}
                    </div>
                    <a
                      className="btn btn-sm"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place}, ${club.city}`)}`}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                    >
                      Open in Maps
                    </a>
                  </div>
                </section>
              )}

              <section className="sec">
                <h2>Hosted by</h2>
                <Link className="ev-club" href={`/clubs/${club.slug}`}>
                  {club.logoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="logo-sticker" src={club.logoUrl} alt={`${club.name} logo`} width={144} height={144} loading="lazy" />
                  )}
                  <div>
                    <b>{club.name}</b>
                    <span>
                      {club.city}
                      {members > 0 && ` · ${members.toLocaleString('en-IN')} members`}
                    </span>
                    {club.subtitle && <span>{club.subtitle}</span>}
                  </div>
                  <span className="btn btn-sm">See the club</span>
                </Link>
              </section>

              <section className="sec hot">
                <div className="chat ev-app">
                  <div>
                    <h3>Don&rsquo;t miss the start.<br /><b>Get a nudge on your phone.</b></h3>
                    <p>RSVP in one tap, get a reminder before the run, and see every run {club.name} posts next.</p>
                    <GetAppLink slug={club.slug} src="event_teaser" className="btn btn-primary">
                      <Icon id="i-phone" />Get the app
                    </GetAppLink>
                  </div>
                </div>
              </section>
            </div>

            <aside className="side" id="get-app">
              <div className="card">
                <div className="when">
                  <i />
                  {[fmtIn(event.startTime, { weekday: 'short', day: 'numeric', month: 'short' }), timeLabel].filter(Boolean).join(', ')}
                </div>
                <h3>{titleClean}</h3>
                <p className="where">{event.locationName || event.locationAddress || club.city}</p>
                {rsvp}
                <p className="fine">
                  {isRace ? `Hosted by ${club.name}` : `Free to RSVP · hosted by ${club.name}`}
                </p>
                <AppPrompt
                  slug={club.slug}
                  src="event_side_qr"
                  ticks={['RSVP in one tap', 'A reminder before the run', "See the club's next runs"]}
                />
              </div>
            </aside>
          </div>

          <Finish club={club} src="event_finish_qr" />
        </div>

        <div className="mbar">
          {rsvp}
          <a className="btn btn-jet" href={appHref(club.slug, 'event_bar')} rel="nofollow">
            <Icon id="i-phone" />Get the app
          </a>
        </div>
      </div>

      <Footer />
    </main>
  );
}
