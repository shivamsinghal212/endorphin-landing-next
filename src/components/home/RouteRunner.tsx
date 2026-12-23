'use client';

import { useEffect, useRef, type ReactNode } from 'react';

type Joints = Record<string, Element[]>;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const RAD = Math.PI / 180;

const jointsOf = (root: Element | null): Joints => {
  const map: Joints = {};
  root?.querySelectorAll('[data-j]').forEach((g) => (map[g.getAttribute('data-j')!] ??= []).push(g));
  return map;
};
const setAll = (j: Joints, k: string, attr: string, v: string) => j[k]?.forEach((g) => g.setAttribute(attr, v));

/**
 * One frame of the run, seen from the side. ph: where he is in the stride,
 * amp: 0 standing to 1 running, win: arms up, face: 1 right to -1 left.
 * Angles are degrees, forward is positive.
 */
function poseSide(j: Joints, ph: number, amp: number, win: number, face: number) {
  const set = (k: string, v: string) => setAll(j, k, 'transform', v);
  const rot = (k: string, a: number) => set(k, `rotate(${a.toFixed(1)})`);
  let low = 0;
  for (const [leg, at] of [['a', ph], ['b', ph + Math.PI]] as const) {
    const near = leg === 'a';
    const c = Math.cos(at), sn = Math.sin(at);
    const thigh = amp * (36 * sn + 10) + (1 - amp) * (near ? 5 : -5);
    const knee = amp * (12 + 38 * (1 + c)) + (1 - amp) * 2;
    rot(`t${leg}`, -thigh);
    rot(`s${leg}`, knee);
    rot(`k${leg}`, (thigh - knee) * (c < 0 ? Math.min(1, -c * 1.6) : 0) * amp + (thigh - knee) * (1 - amp));
    low = Math.max(low, 18.5 * Math.cos(thigh * RAD) + 17.5 * Math.cos((thigh - knee) * RAD));
    // arms swing against the leg on the same side
    rot(`u${leg}`, -((amp * -42 * sn + (1 - amp) * (near ? 4 : -6)) * (1 - win) + (near ? 128 : 226) * win));
    rot(`f${leg}`, -((amp * 88 + (1 - amp) * 14) * (1 - win) + (near ? 30 : -30) * win));
  }
  rot('lean', amp * 9 * (1 - win * 0.6));
  rot('head', -amp * 6 - win * 8);
  const f = Math.abs(face) < 0.12 ? (face < 0 ? -0.12 : 0.12) : face;
  set('body', `translate(0 ${(36 - low - amp * 5 * Math.abs(Math.sin(ph))).toFixed(2)}) scale(${f.toFixed(2)} 1)`);
}

/**
 * The same run seen from the front, for narrow screens: knees and hands come
 * towards you. Scrolling back up turns him round.
 */
function poseFront(j: Joints, ph: number, amp: number, win: number, face: number) {
  const set = (k: string, v: string) => setAll(j, k, 'transform', v);
  for (const [leg, side, at] of [['a', -1, ph], ['b', 1, ph + Math.PI]] as const) {
    const sn = Math.sin(at), lift = amp * Math.max(0, sn);
    const knee = 18.5 * (1 - 0.16 * lift), shin = 1 - 0.62 * lift;
    set(`t${leg}`, `scale(1 ${(knee / 18.5).toFixed(3)})`);
    set(`s${leg}`, `translate(0 ${knee.toFixed(2)}) scale(1 ${shin.toFixed(3)})`);
    set(`k${leg}`, `translate(0 ${(knee + 17.5 * shin).toFixed(2)})`);
    const upper = (amp * 20 + (1 - amp) * 9) * (1 - win) + 146 * win;
    const fore = (amp * (112 - 34 * sn) + (1 - amp) * 10) * (1 - win) + 14 * win;
    set(`u${leg}`, `rotate(${(-side * upper).toFixed(1)})`);
    set(`f${leg}`, `rotate(${(side * fore).toFixed(1)})`);
  }
  const sway = amp * 2.5 * Math.sin(ph);
  set('body', `translate(0 ${(-amp * 4 * Math.abs(Math.sin(ph))).toFixed(2)}) rotate(${sway.toFixed(2)})`);
  set('head', `rotate(${(-sway).toFixed(2)})`);
  setAll(j, 'face', 'opacity', face >= 0 ? '1' : '0');
  setAll(j, 'nape', 'opacity', face < 0 ? '1' : '0');
}

/**
 * Moves Amit along his route. Scrolling sets how far along the track he should
 * be, and he runs to catch up; his stride comes from the distance he covers, so
 * he stands still when the page does. Past the finish his arms go up.
 * With Reduce Motion, or without JavaScript, he rests at the finish.
 */
function animateRoute(root: HTMLElement): () => void {
  const q = <T extends Element>(sel: string) => root.querySelector<T>(sel)!;
  const rt = q<HTMLElement>('.rt'), line = q<SVGPathElement>('.rt-line'), rider = q('.rt-rider');
  const fill = q<HTMLElement>('.rt-fill'), dot = q<HTMLElement>('.rt-dot'), num = q('.rt-num');
  const stops = [...root.querySelectorAll<HTMLElement>('.rt-stop')];
  const lit = [stops, [...root.querySelectorAll('.rt-mark')], [...root.querySelectorAll('.rt-bar')]];
  const sideJ = jointsOf(rider), frontJ = jointsOf(dot);
  const wideMq = window.matchMedia('(min-width: 1100px)');

  // Scroll height -> distance along the track. The two end straights are
  // nearly level, so they get scroll room of their own.
  const N = 640, Y0 = -120, LAST = 140 + 350 * stops.length, Y1 = LAST + 130;
  let table: { total: number; ys: number[] } | null = null;
  const trackTable = () => {
    if (table) return table;
    const total = line.getTotalLength(), a = 361.8, b = total - 402;
    const ys = Array.from({ length: N + 1 }, (_, i) => {
      const l = (total * i) / N;
      if (l < a) return Y0 + ((60 - Y0) * l) / a;
      if (l > b) return LAST + ((Y1 - LAST) * (l - b)) / (total - b);
      return line.getPointAtLength(l).y;
    });
    line.style.strokeDasharray = `${total} ${total}`;
    return (table = { total, ys });
  };

  let pos: number | null = null, wasWide: boolean | null = null;
  let t = 0, amp = 0, win = 0, face = 1, turn = 1, dir = 1, ph = 0;
  let key = '', idle = false, on = -1, wasDone: boolean | null = null;

  const frame = (rest: boolean) => {
    const now = performance.now();
    const dt = clamp((now - (t || now)) / 1000, 0.001, 0.05);
    t = now;
    const rect = rt.getBoundingClientRect(), vh = window.innerHeight, wide = wideMq.matches;
    // the whole route on screen at once means nothing is scrolling it: show it finished
    if (rect.height + 160 < vh) rest = true;
    const nextKey = [wide, rest, Math.round(rect.top), Math.round(rect.width), Math.round(rect.height), vh].join('|');
    if (nextKey === key && idle) return;
    key = nextKey;

    const focus = vh * 0.58 - rect.top;
    let want: number, end: number, gate: number;
    if (wide) {
      const { total, ys } = trackTable();
      const y = clamp((focus * 1000) / Math.max(1, rect.width), Y0, Y1);
      let a = 0, b = N;
      while (b - a > 1) { const m = (a + b) >> 1; if (ys[m] <= y) a = m; else b = m; }
      end = total;
      want = rest ? end : (end * (a + clamp((y - ys[a]) / Math.max(0.001, ys[b] - ys[a]), 0, 1))) / N;
      gate = end - 126;
    } else {
      end = rect.height;
      want = rest ? end - 4 : clamp(focus, 0, end - 4);
      gate = end - 46;
    }
    if (rest || pos === null || wasWide !== wide) {
      pos = want; wasWide = wide; amp = 0; dir = 1; face = 1; win = want >= gate ? 1 : 0;
    }

    const was = pos;
    pos += (want - was) * (1 - Math.exp(-dt * 7));
    if (Math.abs(want - pos) < 0.4) pos = want;
    const moved = pos - was, done = pos >= gate;
    if (Math.abs(moved) > 0.15) dir = moved > 0 ? 1 : -1;
    const ease = (v: number, to: number, rate: number) => (Math.abs(to - v) < 0.01 ? to : v + (to - v) * (1 - Math.exp(-dt * rate)));
    amp = ease(amp, clamp((Math.abs(moved) / dt - 12) / 70, 0, 1), 9);
    win = ease(win, done ? 1 : 0, 9);
    ph += Math.min(Math.abs(moved) / (wide ? 90 : 60), dt * 3) * Math.PI * 2;

    let along = pos, heading = dir;
    if (wide) {
      const { ys } = trackTable();
      const pt = line.getPointAtLength(pos);
      const next = line.getPointAtLength(pos < end - 4 ? pos + 4 : pos - 4);
      const dx = (pos < end - 4 ? next.x - pt.x : pt.x - next.x) / 4;
      heading = Math.abs(dx) > 0.12 ? (dx > 0 ? 1 : -1) * dir : turn;
      line.style.strokeDashoffset = String(end - pos);
      rider.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      const f = clamp((pos / end) * N, 0, N), i = Math.min(N - 1, Math.floor(f));
      along = ys[i] + (ys[i + 1] - ys[i]) * (f - i);
    } else {
      fill.style.height = `${pos}px`;
      dot.style.top = `${pos}px`;
    }
    turn = done ? 1 : heading;
    face = ease(face, turn, 14);
    if (wide) poseSide(sideJ, ph, amp, win, face); else poseFront(frontJ, ph, amp, win, face);
    idle = pos === want && amp === 0 && win === (done ? 1 : 0) && face === turn;

    let reached = 0;
    stops.forEach((s, i) => { if (along >= (wide ? 60 + 350 * i : s.offsetTop + 66) - 1) reached = i + 1; });
    if (reached === on && done === wasDone) return;
    on = reached; wasDone = done;
    for (const list of lit) list.forEach((n, i) => n.setAttribute('data-on', i < on ? '1' : '0'));
    rt.setAttribute('data-done', done ? '1' : '0');
    num.textContent = done ? 'Finished' : stops[Math.max(on, 1) - 1].dataset.when ?? '';
  };

  // Only runs while the route is on screen and motion is allowed.
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, visible = false;
  const loop = () => { frame(false); raf = requestAnimationFrame(loop); };
  const sync = () => {
    cancelAnimationFrame(raf);
    key = '';
    if (calm.matches) frame(true); else if (visible) loop(); else frame(false);
  };
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { rootMargin: '200px' });
  seen.observe(root);
  calm.addEventListener('change', sync);
  // turning a tablet switches layouts even when nothing scrolls
  wideMq.addEventListener('change', sync);
  return () => {
    cancelAnimationFrame(raf);
    seen.disconnect();
    calm.removeEventListener('change', sync);
    wideMq.removeEventListener('change', sync);
  };
}

export default function RouteRunner({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => animateRoute(ref.current!), []);
  return <div ref={ref} className="route">{children}</div>;
}
