'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import { useImgFallback } from '@/lib/img-fallback';

// Hosts allowed in next.config.ts. A race from a new listing site still shows, just not resized.
const RESIZABLE = /^https:\/\/([\w-]+\.)+workers\.dev\/|^https:\/\/(race-registration-cdn\.indiarunning\.com|cdn\.citywoofer\.com|dul6omc8ld2wp\.cloudfront\.net)\//;

/**
 * A card's picture, straight from the API. `whole` shows all of it over a
 * blurred copy: race covers are banners with the name printed to the edges.
 * `children` stand in when there is no picture or it fails to load.
 */
export default function Photo({ src, whole, children }: { src: string | null; whole?: boolean; children: ReactNode }) {
  const { isFailed, imgProps } = useImgFallback();
  if (!src) return children;
  // The resizer gives up on a slow original, so try that directly before giving up too.
  const raw = !RESIZABLE.test(src) || isFailed(src);
  const key = raw ? `raw ${src}` : src;
  if (isFailed(key)) return children;
  return (
    <>
      {whole && <Image className="bb-blur" src={src} alt="" fill sizes="32px" unoptimized={raw} referrerPolicy="no-referrer" />}
      <Image key={key} className={whole ? 'bb-img is-whole' : 'bb-img'} src={src} alt="" fill sizes="(min-width:700px) and (max-width:1099px) 50vw, 300px" unoptimized={raw} {...imgProps(key)} />
    </>
  );
}
