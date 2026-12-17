import type { ClubEvent } from '../page';
import { RunGallery } from './run-gallery';

// Pinned to Asia/Kolkata so the server (UTC) and every browser print the
// same day for a run.
const TZ = 'Asia/Kolkata';

export function fmtRunDate(iso: string, opts: Intl.DateTimeFormatOptions): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { timeZone: TZ, ...opts }).format(d);
}

// Photo shown for a past run: its flyer, else the first recap photo.
export function runImage(event: ClubEvent): string | null {
  return event.coverImageUrl || event.recap?.photos?.[0]?.url || null;
}

// The gallery only earns its space when it adds something to the one photo
// already shown on the card or row.
export function hasExtraMedia(event: ClubEvent): boolean {
  const r = event.recap;
  return !!r && (r.photos.length > 1 || r.videos.length > 0);
}

export function RunFacts({ event }: { event: ClubEvent }) {
  const r = event.recap;
  return (
    <div className="run-facts">
      {event.distanceKm != null && (
        <span className="fact"><b>{event.distanceKm} km</b></span>
      )}
      {event.eventType === 'race_event' && <span className="fact">Race event</span>}
      {r?.showedUp != null && <span className="fact">{r.showedUp.toLocaleString('en-IN')} showed up</span>}
      {r?.paceGroups && <span className="fact">Pace: {r.paceGroups}</span>}
      {r?.after ? (
        <span className="fact">After: {r.after}</span>
      ) : (
        event.locationName && <span className="fact">{event.locationName}</span>
      )}
    </div>
  );
}

function RunRow({ event }: { event: ClubEvent }) {
  const r = event.recap;
  const image = runImage(event);
  const sub = [
    fmtRunDate(event.startTime, { day: 'numeric', month: 'short', year: 'numeric' }),
    event.locationName,
  ]
    .filter(Boolean)
    .join(' · ');
  const summary = r?.summary || event.description;

  return (
    <details className="prev-row">
      <summary className="row">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" loading="lazy" width={112} height={112} />
        ) : (
          <span className="row-noimg" aria-hidden="true" />
        )}
        <span className="row-text">
          <b>{event.title}</b>
          <span>{sub}</span>
        </span>
        <span className="fact">
          {event.distanceKm != null ? `${event.distanceKm} km` : event.eventType === 'race_event' ? 'Race event' : 'Club run'}
        </span>
      </summary>
      <div className="prev-row-body">
        {summary && <p>{summary}</p>}
        <RunFacts event={event} />
        {hasExtraMedia(event) && r && <RunGallery photos={r.photos} videos={r.videos} />}
      </div>
    </details>
  );
}

// Older runs, folded behind one button. Every row is in the HTML (native
// <details>), so crawlers read the full history without any client code.
export function PreviousRunsList({ events }: { events: ClubEvent[] }) {
  if (events.length === 0) return null;
  return (
    <details className="more">
      <summary className="btn btn-ghost">
        <span className="when-closed">
          Show {events.length} more {events.length === 1 ? 'run' : 'runs'}
        </span>
        <span className="when-open">Show fewer</span>
      </summary>
      <div className="rows">
        {events.map((e) => <RunRow key={e.id} event={e} />)}
      </div>
    </details>
  );
}
