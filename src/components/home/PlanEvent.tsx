'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { PlaceAutocomplete } from '@/components/PlaceAutocomplete';
import { STUDIO_EVENT_DRAFT_KEY, STUDIO_EVENT_GO_KEY } from '@/lib/organiser-api';
import { Icon } from './Art';

/** Card backgrounds: a soft fade from one colour to the other, and the text colour that reads on both. */
const BACKGROUNDS = {
  sun: { name: 'Sunshine', from: '#FCD667', to: '#FCD667', ink: '#121515' },
  dawn: { name: 'Sunrise', from: '#FFD08A', to: '#FF9A8B', ink: '#121515' },
  mint: { name: 'Mint', from: '#D3F3DE', to: '#93DDB6', ink: '#121515' },
  sky: { name: 'Sky', from: '#DCE4FF', to: '#A9BDFF', ink: '#121515' },
  red: { name: 'Endorfin red', from: '#E6232A', to: '#C4161D', ink: '#FFFFFF' },
  night: { name: 'Night', from: '#121515', to: '#22386B', ink: '#FFFFFF' },
};

/** Title fonts; the faces are .ho-f-* in home.css. */
const FONTS = { sporty: 'Sporty', clean: 'Clean', tall: 'Tall', classic: 'Classic' };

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
  coverImageUrl: '',
  bg: 'sun' as keyof typeof BACKGROUNDS,
  font: 'sporty' as keyof typeof FONTS,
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

/** The title's font at a given size, as canvas wants it. */
function fontOf(el: HTMLElement, px: number) {
  const { fontStyle, fontWeight, fontFamily } = getComputedStyle(el);
  return `${fontStyle} ${fontWeight} ${px}px ${fontFamily}`;
}

/**
 * The chosen look as a 16:9 cover for the event. Name only: the day and the
 * place can still change after this, and a picture cannot.
 */
async function drawCover(title: string, bg: (typeof BACKGROUNDS)[keyof typeof BACKGROUNDS], nameEl: HTMLElement) {
  const W = 1600, H = 900, PAD = 120, MAX_LINES = 4;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const fade = ctx.createLinearGradient(0, 0, W * 0.4, H);
  fade.addColorStop(0, bg.from);
  fade.addColorStop(1, bg.to);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, W, H);

  await document.fonts.load(fontOf(nameEl, 100), title);
  let size = 210;
  let lines: string[] = [];
  for (; size >= 60; size -= 6) {
    ctx.font = fontOf(nameEl, size);
    lines = [];
    for (const word of title.split(/\s+/)) {
      const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && ctx.measureText(longer).width <= W - PAD * 2) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    const fits = lines.every((l) => ctx.measureText(l).width <= W - PAD * 2);
    if (fits && lines.length <= MAX_LINES && lines.length * size * 1.12 <= H - PAD * 2) break;
  }
  lines = lines.slice(0, 8);
  const step = size * 1.12;
  ctx.fillStyle = bg.ink;
  ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, PAD, H / 2 + (i - (lines.length - 1) / 2) * step, W - PAD * 2));
  return canvas.toDataURL('image/jpeg', 0.92);
}

/** The short version of /create. Same saved draft, and /create does the sign-in and the creating. */
export default function PlanEvent() {
  const router = useRouter();
  const [ev, setEv] = useState(BLANK);
  const [min, setMin] = useState('');
  const [busy, setBusy] = useState(false);
  const nameRef = useRef<HTMLDivElement>(null);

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
    // Drafts from before the looks, or edited by hand.
    if (!(d.bg in BACKGROUNDS)) d.bg = 'sun';
    if (!(d.font in FONTS)) d.font = 'sporty';
    setMin(now);
    setEv(d);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const endTime = ev.endTime > ev.startTime ? ev.endTime : '';
    // A photo already chosen on /create stays.
    const cover = ev.coverImageUrl ? '1' : await drawCover(ev.title.trim(), BACKGROUNDS[ev.bg], nameRef.current!).catch(() => '1');
    try {
      localStorage.setItem(STUDIO_EVENT_DRAFT_KEY, JSON.stringify({ ...ev, endTime }));
      sessionStorage.setItem(STUDIO_EVENT_GO_KEY, cover);
    } catch {
      // Storage blocked: /create just opens empty.
    }
    router.push('/create');
  }

  const bg = BACKGROUNDS[ev.bg];
  const name = ev.title.trim() || 'Saturday long run';

  // Tell the CSS how wide the longest word is, so it can pick a size that keeps every word whole.
  useLayoutEffect(() => {
    const el = nameRef.current!;
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return;
    let gone = false;
    const measure = () => {
      if (gone) return;
      ctx.font = fontOf(el, 100);
      const widest = Math.max(...name.split(/\s+/).map((w) => ctx.measureText(w).width));
      el.style.setProperty('--w', String(widest / 100));
    };
    measure();
    // Again once this font has arrived: the stand-in font is a different width.
    document.fonts.load(fontOf(el, 100), name).then(measure, () => {});
    return () => {
      gone = true;
    };
  }, [name, ev.font]);

  return (
    <div className="ho-card">
      <div className="ho-post" aria-hidden="true" style={{ background: `linear-gradient(160deg, ${bg.from}, ${bg.to})`, color: bg.ink }}>
        <div className="ho-top"><span>Your event</span><Icon name="calendar" size={28} /></div>
        <div ref={nameRef} className={`ho-name ho-f-${ev.font}`}>{name}</div>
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
        <fieldset className="ho-pick">
          <legend className="ho-q">Background</legend>
          {Object.entries(BACKGROUNDS).map(([id, b]) => (
            <label key={id} className="ho-sw" title={b.name}>
              <input type="radio" name="ho-bg" aria-label={b.name} checked={ev.bg === id} onChange={() => setEv({ ...ev, bg: id as typeof ev.bg })} />
              <span style={{ background: `linear-gradient(160deg, ${b.from}, ${b.to})` }} />
            </label>
          ))}
        </fieldset>
        <fieldset className="ho-pick ho-pick-f">
          <legend className="ho-q">Font</legend>
          {Object.entries(FONTS).map(([id, f]) => (
            <label key={id}>
              <input type="radio" name="ho-font" checked={ev.font === id} onChange={() => setEv({ ...ev, font: id as typeof ev.font })} />
              <span className={`ho-f-${id}`}>{f}</span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className="ho-send" disabled={busy}>{busy ? 'Opening…' : 'Create event'}</button>
      </form>
    </div>
  );
}
