'use client';

import { QRCodeSVG } from 'qrcode.react';

// QR to the smart app link (/get in middleware.ts): a phone that scans it
// lands on the right store. `src` shows up as the Play Store install referrer.
export function AppQr({ slug, src }: { slug?: string | null; src: string }) {
  return (
    <QRCodeSVG
      value={`https://www.endorfin.run/get?src=${src}${slug ? `&club=${encodeURIComponent(slug)}` : ''}`}
      size={132}
      level="M"
      marginSize={0}
      bgColor="transparent"
      fgColor="#0A0A0A"
      title="Scan to get the Endorfin app"
    />
  );
}
