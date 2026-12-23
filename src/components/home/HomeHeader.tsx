'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ACCOUNT_LINKS, LogoMark } from '@/components/HeaderClient';
import { useLogin } from '@/lib/use-login';
import './chrome.css';

// Train and Challenges are plain anchors: Pillars.tsx opens the matching tab.
const MENU = [
  { label: 'Races', href: '/running-events' },
  { label: 'Clubs', href: '/clubs' },
  { label: 'Train', href: '#train' },
  { label: 'Challenges', href: '#win' },
  { label: 'For clubs', href: '/for-clubs' },
];

export default function HomeHeader({ isAuthed, userName }: { isAuthed: boolean; userName: string | null }) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<'menu' | 'account' | null>(null);
  const { openLogin, logout, isLoggingOut, loginModal } = useLogin(isAuthed);
  const path = usePathname();
  const home = path === '/' ? '' : '/'; // #train and #win live on the home page
  const close = () => setOpen(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const account = isAuthed ? (
    <>
      {ACCOUNT_LINKS.map((l) => (
        <Link key={l.href} href={l.href} onClick={close}>{l.label}</Link>
      ))}
      <button type="button" onClick={() => { close(); logout(); }} disabled={isLoggingOut}>
        {isLoggingOut ? 'Signing out…' : 'Sign out'}
      </button>
    </>
  ) : (
    <button type="button" onClick={() => { close(); openLogin(); }}>Sign in</button>
  );

  return (
    <header ref={ref} className="wrap hd">
      <Link className="hd-logo" href="/"><LogoMark />endorfin</Link>
      <nav id="site-menu" className="hd-nav glass" aria-label="Main" data-open={open === 'menu'}>
        {MENU.map((m) =>
          m.href.startsWith('#') ? (
            <a key={m.href} href={home + m.href} onClick={close}>{m.label}</a>
          ) : (
            <Link key={m.href} href={m.href} aria-current={path === m.href ? 'page' : undefined} onClick={close}>{m.label}</Link>
          ),
        )}
        <div className="hd-more">{account}</div>
      </nav>
      <div className="hd-side">
        {isAuthed ? (
          <button
            type="button"
            className="hd-sign"
            aria-expanded={open === 'account'}
            aria-controls="account-menu"
            onClick={() => setOpen(open === 'account' ? null : 'account')}
          >
            {userName?.trim().split(/\s+/)[0] || 'Account'}
          </button>
        ) : (
          <button type="button" className="hd-sign" onClick={openLogin}>Sign in</button>
        )}
        <Link className="btn hd-new" href="/create">Create event</Link>
        <button
          className="hd-menu glass"
          type="button"
          aria-label="Menu"
          aria-controls="site-menu"
          aria-expanded={open === 'menu'}
          onClick={() => setOpen(open === 'menu' ? null : 'menu')}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d={open === 'menu' ? 'M6 6l12 12M18 6L6 18' : 'M4 8h16M4 16h16'} />
          </svg>
        </button>
      </div>
      {open === 'account' && <div id="account-menu" className="hd-acct glass">{account}</div>}
      {loginModal}
    </header>
  );
}
