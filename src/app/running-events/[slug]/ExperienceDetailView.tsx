'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import ReactMarkdown from 'react-markdown';
import posthog from 'posthog-js';
import LoginModal from '@/components/LoginModal';
import RaceCouponContext from '@/components/RaceCouponContext';
import { ReminderButton } from '@/components/ReminderButton';
import { useImgFallback } from '@/lib/img-fallback';
import CouponTopStrip from '@/components/CouponTopStrip';
import { couponCta } from '@/lib/coupon-cta';
import { eventPath, registrationClosed } from '@/lib/event-path';
import { buildEventNarrative } from '@/lib/event-seo';
import { useMyRegistrations } from '@/lib/runner-hooks';
import type { DistanceCategory, Event } from '@/lib/api';
import { AppPrompt, Finish, GetAppLink, Icon, appHref } from '@/app/clubs/[slug]/app-prompts';

// Pin to IST so SSR (UTC) and client render identical text (avoids hydration
// mismatch). Mirrors RaceDetailView.
const IST = 'Asia/Kolkata';

function fmtFullDate(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: IST,
  });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: IST,
  });
}
function fmtPrice(amount: number | null, currency: string | null) {
  if (amount == null) return null;
  const cur = currency || 'INR';
  return cur === 'INR' ? `₹${amount.toLocaleString('en-IN')}` : `${cur} ${amount.toLocaleString('en')}`;
}
function hasAnyPrice(cats: DistanceCategory[]): boolean {
  return cats.some((d) => (d.discountedPrice ?? d.price) != null);
}
function titleCase(s: string): string {
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// Organiser markdown sits under this page's own h1 and section h2s, so its
// top-level headings are rendered one level down.
const MD = { h1: 'h3', h2: 'h3' } as const;

function fmtIn(iso: string, opts: Intl.DateTimeFormatOptions) {
  return new Date(iso).toLocaleString('en-GB', { ...opts, timeZone: IST });
}

export default function ExperienceDetailView({
  event,
  isAuthed,
  reminderIsSet,
}: {
  event: Event;
  isAuthed: boolean;
  reminderIsSet: boolean;
}) {
  const router = useRouter();
  const [loginOpen, setLoginOpen] = useState(false);
  // "About" is folded to a few lines with a Read more button. The whole text
  // is always in the HTML (the fold is CSS), so search engines read all of it.
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  // null until measured; false = short enough to show whole, with no button.
  const [aboutLong, setAboutLong] = useState<boolean | null>(null);
  useEffect(() => {
    const el = aboutRef.current;
    // 40px of slack: folding away a line or two is not worth a button.
    if (el) setAboutLong(el.scrollHeight > el.clientHeight + 40);
  }, []);
  const [isFinalizingLogin, startLoginRefresh] = useTransition();
  const pendingInternalPathRef = useRef<string | null>(null);
  const pendingUrlRef = useRef<string | null>(null);
  const postLoginRef = useRef(false);

  useEffect(() => {
    posthog.capture('experience_viewed', {
      event_id: event.id,
      event_slug: event.slug,
      event_title: event.title,
      has_coupon: event.hasCoupon,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  const showCoupon = event.hasCoupon && event.couponDiscountPercent != null;
  const dateStr = fmtFullDate(event.startTime);
  // ponytail: exactly midnight is how a date-only event arrives, so no time is shown for it.
  const rawTime = fmtTime(event.startTime);
  const timeStr = /^12:00\s?am$/i.test(rawTime) ? '' : rawTime;
  const priceStr = fmtPrice(event.priceMin, event.currency) || 'Free';
  // "From"/"onwards" only make sense when ticket prices actually differ.
  const hasPriceRange = new Set(event.distanceCategories.map((d) => d.discountedPrice ?? d.price).filter((p) => p != null)).size > 1;
  // Drop any image whose URL is dead rather than rendering a broken frame —
  // the H1 above already names the event, so no placeholder is needed here.
  const { isFailed, imgProps } = useImgFallback();
  const coverSrc = event.coverImageUrl || event.imageUrl || null;
  const cover = coverSrc && !isFailed(coverSrc) ? coverSrc : null;
  const gallery = (event.galleryImages ?? []).filter(
    (u) => u && u !== coverSrc && !isFailed(u),
  );
  const mapUrl =
    event.latitude != null && event.longitude != null
      ? `https://maps.google.com/?q=${event.latitude},${event.longitude}`
      : null;

  const myRegsQ = useMyRegistrations();
  const myActiveRegistration = isAuthed
    ? myRegsQ.data?.items.find(
        (r) =>
          r.eventId === event.id &&
          r.registrationStatus !== 'cancelled' &&
          (r.paymentStatus === 'paid' || r.paymentStatus === 'free'),
      )
    : undefined;
  const isAlreadyRegistered = !!myActiveRegistration;

  const cta = couponCta(event);
  const heroCtaLabel = showCoupon && cta.intent === 'login'
    ? `Register at ${event.couponDiscountPercent}% off`
    : 'Register';

  const handleRegisterClick = useCallback(
    (e: React.MouseEvent) => {
      posthog.capture('experience_register_clicked', {
        event_id: event.id, event_slug: event.slug, event_title: event.title, source: 'detail',
      });
      if (cta.intent === 'login') {
        e.preventDefault();
        pendingUrlRef.current = null;
        setLoginOpen(true);
      }
    },
    [cta.intent, event.id, event.slug, event.title],
  );

  const handleLoginSuccess = useCallback(() => {
    postLoginRef.current = true;
    startLoginRefresh(() => router.refresh());
  }, [router]);

  useEffect(() => {
    if (!isFinalizingLogin && postLoginRef.current) {
      postLoginRef.current = false;
      const internal = pendingInternalPathRef.current;
      const external = pendingUrlRef.current;
      pendingInternalPathRef.current = null;
      pendingUrlRef.current = null;
      setLoginOpen(false);
      if (internal) router.push(internal);
      else if (external) window.open(external, '_blank', 'noopener,noreferrer');
    }
  }, [isFinalizingLogin, router]);

  // The Register control, used in the header, the side card and the phone bar.
  const registerNode = (source: string) => {
    if (isAlreadyRegistered) {
      return (
        <Link href={`/me/registrations/${myActiveRegistration!.id}`} className="btn ev-booked">
          <Icon id="i-check" />Show ticket
        </Link>
      );
    }
    if (event.eventSourceType === 'organizer' && registrationClosed(event)) {
      return <button type="button" className="btn" disabled>Registration closed</button>;
    }
    if (event.eventSourceType === 'organizer') {
      return (
        <Link
          href={eventPath(event, '/register')}
          className="btn btn-primary"
          onClick={(e) => {
            posthog.capture('experience_register_clicked', { event_id: event.id, event_slug: event.slug, source });
            if (!isAuthed) {
              e.preventDefault();
              pendingInternalPathRef.current = eventPath(event, '/register');
              setLoginOpen(true);
            }
          }}
        >
          Register
        </Link>
      );
    }
    if (event.registrationUrl) {
      return (
        <a className="btn btn-primary" href={event.registrationUrl} target="_blank" rel="noopener noreferrer" onClick={handleRegisterClick}>
          {heroCtaLabel}
        </a>
      );
    }
    return <button type="button" className="btn" disabled>Registration TBD</button>;
  };

  const isExperience = event.category === 'experience';
  const kind = isExperience ? 'experience' : 'run';
  const venue = event.venueName || event.locationName;
  const closes = event.registrationEndDate ? `Booking closes ${fmtFullDate(event.registrationEndDate)}` : null;
  const booked = event.totalTicketsSold ?? 0;
  // Up to four tiles; ones without a value are left out.
  const facts = [
    { icon: 'i-cal', value: fmtIn(event.startTime, { weekday: 'short', day: 'numeric', month: 'short' }), label: 'Date' },
    { icon: 'i-shoe', value: timeStr, label: 'Start' },
    { icon: 'i-tag', value: priceStr, label: hasPriceRange ? 'Entry from' : 'Entry' },
    isAlreadyRegistered
      ? { icon: 'i-check', value: "You're in", label: 'Registered' }
      : { icon: 'i-people', value: booked > 0 ? booked.toLocaleString('en-IN') : '', label: 'Booked' },
  ].filter((f) => f.value);

  return (
    <div className="club-profile">
      {showCoupon && (
        <CouponTopStrip
          couponCode={event.couponCode ?? null}
          couponDiscountPercent={event.couponDiscountPercent ?? null}
          hasCoupon
          size="md"
        />
      )}

      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/running-events">Running events</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{event.title}</span>
        </nav>

        <section className="ev-top">
          <span className="pill">
            {isExperience ? 'Experience' : 'Run'}
            {event.eventType ? ` · ${titleCase(event.eventType)}` : ''}
          </span>
          <h1>{event.title}</h1>
          <div className="sub-line">
            <span className="marker">{[dateStr, timeStr].filter(Boolean).join(' · ')}</span>
            {event.organizerName && (
              <span className="ev-host">
                {event.organizerLogoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={event.organizerLogoUrl} alt="" width={56} height={56} />
                )}
                <span>by <b>{event.organizerName}</b></span>
              </span>
            )}
            {event.ngoName && (
              <span className="ev-host"><span>Proceeds to <b>{event.ngoName}</b></span></span>
            )}
          </div>
          <div className="actions">
            {registerNode('detail')}
            <ReminderButton
              eventType="race"
              eventId={event.id}
              eventStartTime={event.startTime}
              eventTitle={event.title}
              initialIsSet={reminderIsSet}
              isAuthed={isAuthed}
            />
            {closes && <span className="going">{closes}</span>}
          </div>
        </section>

        {cover && (
          // The whole banner, with a blurred copy of itself filling the sides.
          <div className="ev-flyer rd-flyer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ev-flyer-bg" src={cover} alt="" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ev-flyer-fg" src={cover} alt={event.title} fetchPriority="high" {...imgProps(cover)} />
            <div className="cal" aria-hidden="true">
              <em>{fmtIn(event.startTime, { weekday: 'short' })}</em>
              <b>{fmtIn(event.startTime, { day: 'numeric' })}</b>
              <span>{fmtIn(event.startTime, { month: 'short' })}</span>
            </div>
          </div>
        )}
        {gallery.length > 0 && (
          <div className="rd-gallery">
            {gallery.map((url) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={url} src={url} alt="" loading="lazy" {...imgProps(url)} />
            ))}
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

            <section className="sec about rd-about">
              <h2>About this <span className="hl">{kind}</span></h2>
              <div
                ref={aboutRef}
                id="about-text"
                className={`rd-prose${!aboutOpen && aboutLong !== false ? ' rd-fold' : ''}${aboutLong ? ' is-long' : ''}`}
              >
                <ReactMarkdown components={MD}>{buildEventNarrative(event)}</ReactMarkdown>
              </div>
              {aboutLong && (
                <button
                  type="button"
                  className="btn btn-sm rd-more"
                  aria-expanded={aboutOpen}
                  aria-controls="about-text"
                  onClick={() => {
                    // Folding a long text back up would leave the reader far below it.
                    if (aboutOpen) aboutRef.current?.closest('section')?.scrollIntoView({ block: 'start' });
                    setAboutOpen((o) => !o);
                  }}
                >
                  {aboutOpen ? 'Show less' : 'Read more'}
                </button>
              )}
            </section>

            {event.distanceCategories.length > 0 && (
              <section className="sec hot">
                {/* Runs sell distances, not "tickets". */}
                <h2>
                  {isExperience ? <>Pick your <span className="sq">ticket</span></> : <>Pick your <span className="sq">distance</span></>}
                </h2>
                <div className="rd-tix">
                  {event.distanceCategories.map((d) => {
                    const price = hasAnyPrice(event.distanceCategories)
                      ? fmtPrice(d.discountedPrice ?? d.price, d.currency || event.currency)
                      : null;
                    const was =
                      d.discountedPrice != null && d.price != null && d.price !== d.discountedPrice
                        ? fmtPrice(d.price, d.currency || event.currency)
                        : null;
                    return (
                      <div key={d.id} className="rd-tic">
                        <b>{d.categoryName}</b>
                        {(price || (d.inclusions && d.inclusions.length > 0)) && (
                          <div className="rd-tic-stub">
                            {price && <span className="rd-tic-price">{price}{was && <s>{was}</s>}</span>}
                            {d.inclusions && d.inclusions.length > 0 && (
                              <ul className="ticks">
                                {d.inclusions.map((inc, i) => <li key={i}><Icon id="i-check" />{inc}</li>)}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {venue && (
              <section className="sec">
                <h2>Where it <span className="hl">{isExperience ? 'happens' : 'starts'}</span></h2>
                <div className="ev-where">
                  <div className="stat-ic"><Icon id="i-pin" /></div>
                  <div>
                    <b>{venue}</b>
                    {event.locationAddress && <span>{event.locationAddress}</span>}
                  </div>
                  {mapUrl && (
                    <a className="btn btn-sm" href={mapUrl} target="_blank" rel="noopener noreferrer nofollow">Open in Maps</a>
                  )}
                </div>
              </section>
            )}

            {event.ngoName && (
              <section className="sec">
                <h2>Where your money <span className="sq">goes</span></h2>
                <div className="ev-club">
                  {event.ngoLogoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="logo-sticker rd-logo" src={event.ngoLogoUrl} alt={`${event.ngoName} logo`} loading="lazy" />
                  ) : (
                    <em className="logo-sticker rd-logo" aria-hidden>{event.ngoName.charAt(0).toUpperCase()}</em>
                  )}
                  <div>
                    <b>
                      {event.donationPercent != null
                        ? `${event.donationPercent}% of proceeds support ${event.ngoName}`
                        : `Proceeds support ${event.ngoName}`}
                    </b>
                    {event.donationNoteMd && (
                      <div className="rd-prose"><ReactMarkdown components={MD}>{event.donationNoteMd}</ReactMarkdown></div>
                    )}
                  </div>
                  {event.ngoUrl && (
                    <a className="btn btn-sm" href={event.ngoUrl} target="_blank" rel="noopener noreferrer">Visit {event.ngoName}</a>
                  )}
                </div>
              </section>
            )}

            {event.organizerName && (
              <section className="sec">
                <h2>Organised <span className="hl">by</span></h2>
                <div className="ev-club">
                  {event.organizerLogoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="logo-sticker rd-logo" src={event.organizerLogoUrl} alt={`${event.organizerName} logo`} loading="lazy" />
                  ) : (
                    <em className="logo-sticker rd-logo" aria-hidden>{event.organizerName.charAt(0).toUpperCase()}</em>
                  )}
                  <div>
                    <b>{event.organizerName}</b>
                    {(event.organizerEmail || event.organizerPhone) && (
                      <span className="rd-contact">
                        {event.organizerEmail && <a href={`mailto:${event.organizerEmail}`}>{event.organizerEmail}</a>}
                        {event.organizerPhone && (<>{event.organizerEmail ? ' · ' : ''}<a href={`tel:${event.organizerPhone}`}>{event.organizerPhone}</a></>)}
                      </span>
                    )}
                  </div>
                  {event.website && (
                    <a className="btn btn-sm" href={event.website} target="_blank" rel="noopener noreferrer">Website</a>
                  )}
                </div>
              </section>
            )}

            {(event.refundPolicyMd || event.termsMd) && (
              <section className="sec">
                <h2>Good to <span className="sq">know</span></h2>
                <div className="faq rd-faq">
                  {event.refundPolicyMd && (
                    <details>
                      <summary>Refund policy</summary>
                      <div className="rd-prose"><ReactMarkdown components={MD}>{event.refundPolicyMd}</ReactMarkdown></div>
                    </details>
                  )}
                  {event.termsMd && (
                    <details>
                      <summary>Terms &amp; conditions</summary>
                      <div className="rd-prose"><ReactMarkdown components={MD}>{event.termsMd}</ReactMarkdown></div>
                    </details>
                  )}
                </div>
              </section>
            )}

            <section className="sec hot">
              <div className="chat ev-app">
                <div>
                  <h3>Signed up? Now train for it.<br /><b>Track every run in the app.</b></h3>
                  <p>Log your runs, watch your 5K and 10K times drop, and find a club to train with before race day.</p>
                  <GetAppLink slug={null} src="race_teaser" className="btn btn-primary">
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
                {[fmtIn(event.startTime, { weekday: 'short', day: 'numeric', month: 'short' }), timeStr].filter(Boolean).join(', ')}
              </div>
              <h3>{event.title}</h3>
              <p className="where">{venue || 'Venue to be announced'}</p>
              <p className="rd-price">{hasPriceRange && 'From '}<b>{priceStr}</b></p>
              {registerNode('side')}
              <p className="fine">{closes ?? (event.organizerName ? `Organised by ${event.organizerName}` : 'Limited spots')}</p>
              <AppPrompt
                slug={null}
                src="race_side_qr"
                ticks={['Track every run', 'Your fastest 5K and 10K', 'Clubs to train with']}
              />
            </div>
          </aside>
        </div>

        <Finish src="race_finish_qr" />
      </div>

      <div className="mbar rd-mbar">
        <div>
          <b>{priceStr}{hasPriceRange && <small> onwards</small>}</b>
          {event.registrationEndDate ? (
            <span>Closes {fmtIn(event.registrationEndDate, { day: 'numeric', month: 'short' })}</span>
          ) : venue ? (
            <span>{venue}</span>
          ) : null}
        </div>
        {registerNode('bar')}
        <a className="btn btn-jet" href={appHref(null, 'race_bar')} rel="nofollow" aria-label="Get the Endorfin app">
          <Icon id="i-phone" />
        </a>
      </div>

      <LoginModal
        open={loginOpen || isFinalizingLogin}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
        finalizing={isFinalizingLogin}
        context={<RaceCouponContext race={event} />}
        title={
          showCoupon ? (<>One tap to your <span className="v1lm-red">discount.</span></>)
                     : (<>Sign in to <span className="v1lm-red">book.</span></>)
        }
        subtitle={
          showCoupon
            ? 'Sign in to unlock your member discount.'
            : 'Sign in so we can save your booking and remind you on the day.'
        }
      />
    </div>
  );
}
