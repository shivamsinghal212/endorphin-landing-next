// Server-rendered "get the app" pieces shared by the club page and the club
// event page. Styles live in club-profile.css.
import type { ReactNode } from 'react';
import type { Club } from '@/lib/admin-api';
import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/store-links';
import { AppQr } from './app-qr';

// Smart app link (middleware.ts): a phone goes straight to its store, and
// `src` arrives as the Play Store install referrer. Links to it carry
// rel="nofollow": for a crawler it is only a redirect to the home page.
export function appHref(slug: string | null, src: string) {
  return `/get?src=${src}${slug ? `&club=${encodeURIComponent(slug)}` : ''}`;
}

export function Icon({ id }: { id: string }) {
  return <svg className="ic" aria-hidden="true"><use href={`#${id}`} /></svg>;
}

// "Get the app" behaves differently by screen: on a phone it opens the store,
// on desktop it points at the QR card in the side column.
export function GetAppLink({
  slug,
  src,
  className,
  children,
}: {
  slug: string | null;
  src: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <>
      <a className={`${className ?? ''} only-desktop`} href="#get-app">{children}</a>
      <a className={`${className ?? ''} only-mobile`} href={appHref(slug, src)} rel="nofollow">{children}</a>
    </>
  );
}

export function StoreLinks() {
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

// QR + store buttons, for inside the sticky side card.
export function AppPrompt({ slug, src, ticks }: { slug: string | null; src: string; ticks: string[] }) {
  return (
    <>
      <div className="or">Better on your phone</div>
      <div className="qr-row">
        <div className="qr"><AppQr slug={slug} src={src} /></div>
        <div>
          <b>Scan to get the Endorfin app</b>
          <ul className="ticks">
            {ticks.map((t) => <li key={t}><Icon id="i-check" />{t}</li>)}
          </ul>
        </div>
      </div>
      <StoreLinks />
    </>
  );
}

// Without a club (the clubs list) the copy talks about every club.
export function Finish({ club, src }: { club?: Club; src: string }) {
  return (
    <section className="finish">
      <div className="checker" aria-hidden="true" />
      <div className="finish-in">
        <div>
          <p className="kicker">Finish line</p>
          {club ? (
            <>
              <h2>
                Get run reminders.<br />
                <span>Join the club.</span>
              </h2>
              <p>Install Endorfin to RSVP to {club.name} runs, get reminders, and track your training.</p>
            </>
          ) : (
            <>
              <h2>
                Every club. Every run.<br />
                <span>In your pocket.</span>
              </h2>
              <p>Join clubs, RSVP in a tap and get a reminder before every run. Free on iPhone and Android.</p>
            </>
          )}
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
          <AppQr slug={club?.slug} src={src} />
          <small>Scan with your phone</small>
        </div>
      </div>
    </section>
  );
}
