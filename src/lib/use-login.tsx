'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import LoginModal from '@/components/LoginModal';
import { logoutAction } from '@/app/actions/auth';

/**
 * Sign in / sign out for a site header. Render `loginModal` once anywhere in
 * the header; it opens by itself on ?login=1 and follows ?next= afterwards.
 */
export function useLogin(isAuthed: boolean) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [isLoggingOut, startTransition] = useTransition();
  // Tracks the post-login server refresh so the modal can show a loader
  // until the new render (with auth state) actually commits.
  const [isFinalizingLogin, startLoginRefresh] = useTransition();
  const postLoginRef = useRef(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Auto-open the login modal when arriving with ?login=1 (e.g. redirected
  // from /admin/studio without a session). One-shot — strip the param so
  // refreshes don't keep re-opening it.
  useEffect(() => {
    if (!isAuthed && searchParams?.get('login') === '1') {
      setLoginOpen(true);
      const url = new URL(window.location.href);
      url.searchParams.delete('login');
      window.history.replaceState(null, '', url.pathname + (url.search || ''));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoginSuccess = () => {
    postLoginRef.current = true;
    const next = searchParams?.get('next');
    startLoginRefresh(() => {
      if (next && next.startsWith('/')) {
        router.push(next);
      } else {
        router.refresh();
      }
    });
  };

  // Close the modal once the server re-render commits (transition flips
  // back to idle). The post-login ref guards against closing the modal on
  // unrelated transitions.
  useEffect(() => {
    if (!isFinalizingLogin && postLoginRef.current) {
      postLoginRef.current = false;
      setLoginOpen(false);
    }
  }, [isFinalizingLogin]);

  const logout = () => {
    startTransition(async () => {
      await logoutAction();
      router.refresh();
    });
  };

  return {
    openLogin: () => setLoginOpen(true),
    logout,
    isLoggingOut,
    loginModal: (
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
        finalizing={isFinalizingLogin}
      />
    ),
  };
}
