'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import LoginModal from '@/components/LoginModal';
import JoinClubFormModal from './join-club-form-modal';
import { AppQr } from './app-qr';
import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/store-links';
import type { JoinFormField } from '@/lib/admin-api';

interface JoinClubModalProps {
  isOpen: boolean;
  onClose: () => void;
  slug: string;
  clubName: string;
  joinForm: JoinFormField[] | null;
  requiresApproval: boolean;
  isAuthed: boolean;
}

export function JoinClubModal({
  isOpen,
  onClose,
  slug,
  clubName,
  joinForm,
  requiresApproval,
  isAuthed,
}: JoinClubModalProps) {
  const router = useRouter();
  const [loginOpen, setLoginOpen] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  // Set after the backend confirms the join — drives the confirmation modal.
  const [successStatus, setSuccessStatus] = useState<'pending' | 'active' | null>(null);
  const wantsJoinAfterLogin = useRef(false);
  const fields = joinForm ?? [];

  useEffect(() => {
    if (!isOpen) {
      setLoginOpen(false);
      setFinalizing(false);
      setSuccessStatus(null);
      wantsJoinAfterLogin.current = false;
      return;
    }
    if (!isAuthed) {
      wantsJoinAfterLogin.current = true;
      setLoginOpen(true);
    }
  }, [isOpen, isAuthed]);

  useEffect(() => {
    if (isAuthed && wantsJoinAfterLogin.current) {
      wantsJoinAfterLogin.current = false;
      setFinalizing(false);
      setLoginOpen(false);
    }
  }, [isAuthed]);

  return (
    <>
      <LoginModal
        open={isOpen && (loginOpen || finalizing)}
        onClose={() => {
          if (finalizing) return;
          wantsJoinAfterLogin.current = false;
          setLoginOpen(false);
          onClose();
        }}
        onSuccess={() => {
          setFinalizing(true);
          router.refresh();
        }}
        finalizing={finalizing}
        title={
          <>
            Sign in to <span className="v1lm-red">join.</span>
          </>
        }
        subtitle={`One tap to join ${clubName}.`}
      />

      <JoinClubFormModal
        open={isOpen && isAuthed && !loginOpen && !finalizing && !successStatus}
        onClose={onClose}
        slug={slug}
        clubName={clubName}
        fields={fields}
        autoJoin={!requiresApproval}
        onSuccess={(status) => {
          // Don't router.refresh() yet — the refreshed membership status would
          // swap JoinClubButton to another branch and unmount this modal tree,
          // killing the confirmation. Refresh when the user dismisses it.
          setSuccessStatus(status);
        }}
      />

      <JoinSuccessModal
        open={isOpen && successStatus !== null}
        status={successStatus ?? 'pending'}
        slug={slug}
        clubName={clubName}
        onClose={() => {
          onClose();
          router.refresh();
        }}
      />
    </>
  );
}

// Confirmation shown after the backend accepts the join. "pending" means the
// club requires approval, so the request sits with the admins; "active" means
// auto-join and the user is already a member.
function JoinSuccessModal({
  open,
  status,
  slug,
  clubName,
  onClose,
}: {
  open: boolean;
  status: 'pending' | 'active';
  slug: string;
  clubName: string;
  onClose: () => void;
}) {
  const pending = status === 'pending';

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="v1lm-overlay" />
        <Dialog.Content className="v1lm-modal" aria-describedby={undefined}>
          <Dialog.Title className="sr-only">
            {pending ? 'Request sent' : `Welcome to ${clubName}`}
          </Dialog.Title>

          <button
            type="button"
            className="v1lm-close"
            aria-label="Close"
            onClick={onClose}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <div className="v1lm-body">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-[#5C544A] uppercase mb-1">
              {pending ? 'Request sent' : 'Joined'}
            </span>
            <h2 className="v1lm-h2">
              {pending ? 'You’re almost in' : `Welcome to ${clubName}`}
              <span className="v1lm-red">.</span>
            </h2>
            <p className="v1lm-sub">
              {pending
                ? 'We’ve received your request and notified the club admin. You’ll hear back once they approve it.'
                : `You’re now a member of ${clubName}. See you on the next run.`}
            </p>

            {/* The moment someone joins is the best moment to ask for the
                install: QR on desktop, one store button on a phone. */}
            <div className="mt-5 flex items-center gap-4 rounded-2xl bg-[#F5F0EB] p-3 text-left">
              <div className="hidden w-[92px] shrink-0 rounded-xl bg-white p-2 sm:block [&>svg]:h-auto [&>svg]:w-full">
                <AppQr slug={slug} src="club_joined_qr" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0A0A0A]">
                  {pending ? 'Get the app while you wait' : 'Now get the app'}
                </p>
                <p className="text-[13px] leading-snug text-[#5E574F]">
                  RSVP to runs, get reminders and track your training.
                </p>
                <a
                  className="mt-2 inline-block text-[13px] font-semibold text-[#E6232A] sm:hidden"
                  href={`/get?src=club_joined&club=${encodeURIComponent(slug)}`}
                  rel="nofollow"
                >
                  Get the Endorfin app →
                </a>
                <p className="mt-2 hidden gap-3 text-[13px] font-semibold text-[#0A0A0A] sm:flex">
                  <a className="underline underline-offset-2" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">App Store</a>
                  <a className="underline underline-offset-2" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">Google Play</a>
                </p>
              </div>
            </div>

            <button type="button" className="v1lm-btn-primary mt-4" onClick={onClose}>
              Got it
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
