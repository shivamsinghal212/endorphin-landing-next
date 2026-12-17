import Link from 'next/link';
import type { Club } from '@/lib/admin-api';
import type { MyMembership } from '@/lib/api';
import type { ClubEvent } from '../page';
import { RsvpButton } from './rsvp-button';
import { ReminderButton } from '@/components/ReminderButton';
import ShareEventButton from '@/components/ShareEventButton';

const SITE = 'https://www.endorfin.run';

// ─── helpers ────────────────────────────────────────

// Render dates/times in IST regardless of where the page renders (Vercel
// serverless runs in UTC, which would otherwise show the wrong hour).
const TZ = 'Asia/Kolkata';

function parseDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(iso.includes('T') ? iso : `${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function fmtIn(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions): string {
  const d = parseDate(iso);
  if (!d) return '';
  return new Intl.DateTimeFormat('en-IN', { timeZone: TZ, ...opts }).format(d);
}

function fmtWeekdayShort(iso: string | null | undefined) {
  return fmtIn(iso, { weekday: 'short' });
}

function fmtTime12h(iso: string | null | undefined) {
  return fmtIn(iso, { hour: 'numeric', minute: '2-digit', hour12: true })
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function fmtDayNum(iso: string | null | undefined) {
  return fmtIn(iso, { day: 'numeric' });
}

function fmtFullDate(iso: string | null | undefined) {
  return fmtIn(iso, { weekday: 'long', day: 'numeric', month: 'long' });
}

function fmtDistance(km: number | null | undefined) {
  if (km == null) return '';
  return `${km} km`;
}

function stripTitleEnd(title: string) {
  return title.trim().replace(/[.!?…]+$/, '');
}

// ─── component ──────────────────────────────────────

export function NextRun({
  event,
  club,
  isAuthed,
  myMembership,
  reminderEventIds,
}: {
  event: ClubEvent | null;
  club: Club;
  isAuthed: boolean;
  myMembership: MyMembership | null;
  reminderEventIds: Set<string>;
}) {
  if (!event) return null;

  const isRace = event.eventType === 'race_event';
  const time = fmtTime12h(event.startTime);
  const titleClean = stripTitleEnd(event.title);
  const after = event.recap?.after?.trim() || '';
  const eventPath = `/clubs/${club.slug}/events/${event.slug || event.id}`;
  const shareDateLabel = [fmtFullDate(event.startTime), time].filter(Boolean).join(' · ');
  const appHref = `/get?src=club_next_run&club=${encodeURIComponent(club.slug)}`;

  return (
    <section className="sec hot" id="next-run" aria-label="Next run">
      <h2>
        Next <span className="sq">run</span>{' '}
        <small>{[fmtIn(event.startTime, { weekday: 'long' }), time].filter(Boolean).join(', ')}</small>
      </h2>
      <article className="next">
        {/* Whole flyer is clickable → event detail page. */}
        <Link
          href={eventPath}
          aria-label={`View ${titleClean}`}
          className={`next-img${event.coverImageUrl ? '' : ' is-empty'}`}
        >
          {event.coverImageUrl && (
            // Real <img> so Google Images can index the flyer.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={event.coverImageUrl} alt="" loading="lazy" width={1200} height={1500} />
          )}
          <span className="cal" aria-hidden="true">
            <em>{fmtWeekdayShort(event.startTime)}</em>
            <b>{fmtDayNum(event.startTime)}</b>
            <span>{fmtIn(event.startTime, { month: 'short' })}</span>
          </span>
        </Link>

        <div className="next-body">
          <span className="pill">{isRace ? 'Race event' : 'Club run'}</span>
          <h3>
            <Link href={eventPath}>{titleClean}</Link>
          </h3>
          {event.description && <p>{event.description}</p>}

          <dl className="facts">
            <div>
              <dt>Start</dt>
              <dd>{time || '—'}</dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>{event.locationName || '—'}</dd>
            </div>
            {event.distanceKm != null && event.distanceKm > 0 && (
              <div>
                <dt>Distance</dt>
                <dd>{fmtDistance(event.distanceKm)}</dd>
              </div>
            )}
            {after && (
              <div>
                <dt>After</dt>
                <dd>{after}</dd>
              </div>
            )}
          </dl>

          <div className="actions">
            {!isRace && (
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
            )}
            <ReminderButton
              eventType="club_event"
              eventId={event.id}
              eventStartTime={event.startTime}
              eventTitle={event.title}
              initialIsSet={reminderEventIds.has(event.id)}
              isAuthed={isAuthed}
            />
            <ShareEventButton
              url={`${SITE}${eventPath}`}
              title={event.title}
              dateLabel={shareDateLabel}
              locationLabel={event.locationName}
              clubName={club.name}
              eventSlug={event.slug || event.id}
              source="club_page_next"
            />
            {event.goingCount > 0 && (
              <span className="going">
                <strong>{event.goingCount}</strong> going
              </span>
            )}
          </div>

          <div className="nudge">
            <svg className="ic" aria-hidden="true"><use href="#i-phone" /></svg>
            <span>RSVP and get reminders on your phone.</span>
            <a className="only-desktop" href="#get-app">Get the app →</a>
            <a className="only-mobile" href={appHref} rel="nofollow">Get the app →</a>
          </div>
        </div>
      </article>
    </section>
  );
}
