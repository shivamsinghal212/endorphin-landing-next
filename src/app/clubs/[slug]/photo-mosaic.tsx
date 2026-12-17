'use client';

import { useRef } from 'react';

export type MosaicPhoto = { src: string; alt: string };

// Photo grid at the top of the club page. Any tile (or "See all") opens every
// photo in a native <dialog>; photos inside it load only once it is open.
export function PhotoMosaic({ photos }: { photos: MosaicPhoto[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  if (photos.length === 0) return null;
  // The grid has layouts for 1, 2, 3 and 5 tiles.
  const n = photos.length >= 5 ? 5 : photos.length >= 3 ? 3 : photos.length;
  const open = () => dlg.current?.showModal();

  return (
    <div className="mosaic-wrap">
      <div className="mosaic" data-n={n}>
        {photos.slice(0, n).map((p, i) => (
          <button type="button" key={p.src} onClick={open} aria-label={`View photos: ${p.alt}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.src}
              alt={p.alt}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : undefined}
            />
          </button>
        ))}
      </div>
      {photos.length > n && (
        <button type="button" className="btn btn-sm see-all" onClick={open}>
          <svg className="ic" aria-hidden="true"><use href="#i-photos" /></svg>
          See all {photos.length} photos
        </button>
      )}
      <dialog
        ref={dlg}
        className="photos-dialog"
        aria-label="Club photos"
        onClick={(e) => e.target === dlg.current && dlg.current?.close()}
      >
        <div className="photos-head">
          <b>{photos.length} photos</b>
          <button type="button" className="icon-btn" onClick={() => dlg.current?.close()} aria-label="Close">
            <svg className="ic" aria-hidden="true"><use href="#i-close" /></svg>
          </button>
        </div>
        <div className="photos-grid">
          {photos.map((p) => (
            <figure key={p.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.alt} loading="lazy" />
              <figcaption>{p.alt}</figcaption>
            </figure>
          ))}
        </div>
      </dialog>
    </div>
  );
}
