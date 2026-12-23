'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { PlaceAutocomplete } from '@/components/PlaceAutocomplete';
import { STUDIO_EVENT_DRAFT_KEY, STUDIO_EVENT_GO_KEY } from '@/lib/organiser-api';
import { Icon } from './Art';

const BLANK = {
  title: '',
  startTime: '',
  endTime: '',
  locationName: '',
  locationAddress: '',
  latitude: null as number | null,
  longitude: null as number | null,
  isPaid: false,
  price: '',
};

/** Local wall-clock text, as `datetime-local` wants it. */
const local = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

/** The coming Saturday, 6 AM. */
function nextSaturday() {
  const d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  d.setHours(6, 0, 0, 0);
  return local(d);
}

function when(start: string) {
  const d = new Date(start);
  if (Number.isNaN(d.getTime())) return null;
  const day = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
  return `${day}, ${time}`;
}

/** The short version of /create. Same saved draft, and /create does the sign-in and the creating. */
export default function PlanEvent() {
  const router = useRouter();
  const [ev, setEv] = useState(BLANK);
  const [min, setMin] = useState('');
  const [busy, setBusy] = useState(false);

  // After mount: the draft and the clock only exist in the browser.
  useEffect(() => {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STUDIO_EVENT_DRAFT_KEY) || '{}') ?? {};
    } catch {
      // Unreadable draft: start fresh.
    }
    const now = local(new Date());
    const d = { ...BLANK, ...saved };
    if (!(d.startTime > now)) d.startTime = nextSaturday();
    setMin(now);
    setEv(d);
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const endTime = ev.endTime > ev.startTime ? ev.endTime : '';
    try {
      localStorage.setItem(STUDIO_EVENT_DRAFT_KEY, JSON.stringify({ ...ev, endTime }));
      sessionStorage.setItem(STUDIO_EVENT_GO_KEY, '1');
    } catch {
      // Storage blocked: /create just opens empty.
    }
    router.push('/create');
  }

  return (
    <div className="ho-card">
      <div className="ho-post" aria-hidden="true">
        <div className="ho-top"><span>Your event</span><Icon name="calendar" size={28} /></div>
        <div className="ho-name">{ev.title.trim() || 'Saturday long run'}</div>
        <div className="ho-line">{when(ev.startTime) ?? 'Pick a day'}<br />{ev.locationName.trim() || 'Your meeting point'}</div>
        <div className="ho-go">{ev.isPaid && ev.price ? `₹${ev.price} to join` : 'Free to join'}</div>
      </div>
      <form className="ho-form" onSubmit={onSubmit}>
        <div className="ho-h">Create your event.</div>
        <div>
          <label className="ho-q" htmlFor="ho-title">Event name</label>
          <input
            id="ho-title"
            className="ho-in"
            value={ev.title}
            onChange={(e) => setEv({ ...ev, title: e.target.value })}
            placeholder="Saturday long run"
            pattern=".*\S.*"
            autoComplete="off"
            required
          />
        </div>
        <div>
          <label className="ho-q" htmlFor="ho-start">Starts</label>
          <input
            id="ho-start"
            className="ho-in"
            type="datetime-local"
            value={ev.startTime}
            min={min || undefined}
            onChange={(e) => setEv({ ...ev, startTime: e.target.value })}
            required
          />
        </div>
        <div className="ho-place">
          <label className="ho-q" htmlFor="ho-place">Meeting point <span>(optional)</span></label>
          <PlaceAutocomplete
            id="ho-place"
            placeholder="Search a place"
            value={ev.locationName}
            onChange={(locationName) => setEv((d) => ({ ...d, locationName, locationAddress: '', latitude: null, longitude: null }))}
            onPick={(p) => setEv((d) => ({ ...d, locationName: p.name, locationAddress: p.address, latitude: p.latitude, longitude: p.longitude }))}
          />
        </div>
        <button type="submit" className="ho-send" disabled={busy}>{busy ? 'Opening…' : 'Create event'}</button>
      </form>
    </div>
  );
}
