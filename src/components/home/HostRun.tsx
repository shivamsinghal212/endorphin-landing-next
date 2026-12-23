'use client';

import Link from 'next/link';
import LoginModal from '@/components/LoginModal';
import { useClubOnboard } from '@/lib/use-club-onboard';
import { Icon } from './Art';
import PlanEvent from './PlanEvent';

/** The club's name, then sign in if needed: the request is sent once they're in. */
function ListClub() {
  const f = useClubOnboard('home_host', 'name');
  if (f.submitted) {
    return (
      <p className="ho-ok" role="status">
        <b>Got it. We’ll set up {f.cleaned}.</b>
        We’ll be in touch soon.
      </p>
    );
  }
  return (
    <>
      <form className="ho-club" onSubmit={f.onSubmit}>
        <input
          aria-label="Your club’s name"
          placeholder="Your club’s name"
          value={f.handle}
          onChange={(e) => f.setHandle(e.target.value)}
          maxLength={120}
          autoComplete="organization"
          required
        />
        <button type="submit" disabled={f.submitting}>{f.submitting ? 'Sending…' : 'List your club'}</button>
      </form>
      {f.error && <p className="ho-err" role="alert">{f.error}</p>}
      <LoginModal
        open={f.loginOpen}
        onClose={f.closeLogin}
        onSuccess={f.onLoginSuccess}
        title="Sign in to list your club."
        subtitle={`So we know who to contact about ${f.cleaned}.`}
      />
    </>
  );
}

/** For club owners: list the club, or start an event right here. */
export default function HostRun() {
  return (
    <section id="host" className="wrap sec">
      <div className="ho">
        <div className="ho-say">
          <h2 className="h2">Run a club?{' '}<br />Host your events for free.</h2>
          <ul className="ho-list">
            {['See who’s coming', 'Approve new members', 'Chat and polls in one place'].map((t) => (
              <li key={t}><i><Icon name="tick" size={16} weight={3} /></i>{t}</li>
            ))}
          </ul>
          <ListClub />
          <Link className="ho-how" href="/for-clubs">See how it works</Link>
        </div>
        <PlanEvent />
      </div>
    </section>
  );
}
