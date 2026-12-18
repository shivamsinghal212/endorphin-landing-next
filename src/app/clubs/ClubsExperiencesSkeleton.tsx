// Instant skeleton for /clubs and the pages under it (club, club event).
// Next renders this (via loading.tsx) as the Suspense fallback while the page
// does its dynamic server work, so the visitor sees the nav at once instead
// of a blank tab.
//
// A pure, static server component: the nav shell reuses the real header's
// classes so the fixed bar doesn't jump, and the body is an empty block in
// the light pages' background colour. Nothing here touches cookies/headers,
// so the fallback stays statically prerenderable.

// Endorfin logo mark — copied from HeaderClient so the nav shell matches.
const LogoMark = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-7 h-7">
    <g fill="currentColor" fillRule="evenodd" clipRule="evenodd">
      <path d="M8 1.5a6.48 6.48 0 00-4.707 2.017.75.75 0 11-1.086-1.034A7.98 7.98 0 018 0a7.98 7.98 0 015.793 2.483.75.75 0 11-1.086 1.034A6.48 6.48 0 008 1.5zM1.236 5.279a.75.75 0 01.514.927 6.503 6.503 0 004.727 8.115.75.75 0 11-.349 1.459 8.003 8.003 0 01-5.82-9.986.75.75 0 01.928-.515zm13.528 0a.75.75 0 01.928.515 8.003 8.003 0 01-5.82 9.986.75.75 0 01-.35-1.459 6.503 6.503 0 004.728-8.115.75.75 0 01.514-.927z" />
      <path d="M8 4.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM3 8a5 5 0 1110 0A5 5 0 013 8z" opacity=".25" />
    </g>
  </svg>
);

// Mirrors HeaderClient's nav, which collapsed to a single primary entry when
// /experiences was retired. The skeleton kept advertising "Experiences" — a
// nav link to a route that now 308s away.
const NAV = [{ label: 'Running Events', key: 'running-events' }] as const;

export default function ClubsExperiencesSkeleton({
  active,
}: {
  active: 'clubs' | 'experiences';
}) {
  return (
    <>
      {/* Static nav shell — same classes as the real header so it's
          pixel-aligned and the fixed bar doesn't vanish during the load. */}
      <nav className="v1-nav" id="site-nav" aria-hidden="true">
        <div className="container v1-nav-inner">
          <span className="flex items-center gap-2.5 font-logo font-semibold text-[22px] tracking-tight text-bone">
            <span className="text-signal inline-flex">
              <LogoMark />
            </span>
            endorfin
          </span>
          <ul className="v1-nav-links">
            {/* No is-current here: this skeleton only ever renders for
                /clubs, so the current item is the "Clubs" trigger below. */}
            {NAV.map((l) => (
              <li key={l.key}>
                <span className="is-primary">{l.label}</span>
              </li>
            ))}
            <li className="v1-nav-sub-wrap">
              <span className={`v1-nav-sub-trigger is-primary${active === 'clubs' ? ' is-current' : ''}`}>
                Clubs
                <svg className="v1-nav-sub-chevron" viewBox="0 0 12 12" width="10" height="10" fill="none" aria-hidden="true">
                  <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </li>
          </ul>
          <div className="v1-nav-actions-desktop">
            <span className="v1-nav-auth">Sign in</span>
            <span className="v1-nav-cta">Download</span>
          </div>
          <button type="button" className="v1-nav-toggle" tabIndex={-1} aria-hidden="true">
            <span className="v1-nav-toggle-bars" aria-hidden="true" />
          </button>
        </div>
      </nav>

      {/* The pages under /clubs are light. A plain paper block (inline, so it
          needs no stylesheet) avoids a dark flash before they render. */}
      <div aria-busy="true" style={{ background: '#FBF8F4', minHeight: '100vh' }} />
    </>
  );
}
