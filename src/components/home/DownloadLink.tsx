'use client';

import type { ReactNode } from 'react';
import { useStoreLink } from '@/lib/use-store-link';

/** Phones go straight to their app store; desktop scrolls to the store buttons and QR code. */
export default function DownloadLink({ className, children }: { className?: string; children: ReactNode }) {
  return <a className={className} href={useStoreLink('#download')}>{children}</a>;
}
