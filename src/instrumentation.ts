// Server-side calls to the public API go over Railway's private network
// (free) instead of the public edge (billed egress). Inert unless
// API_INTERNAL_URL is set, e.g. http://endorphinbackend.railway.internal:8080.
// If the private address can't be reached, the call falls back to the public
// URL and logs once, so the site never breaks over this.
// ponytail: one rewrite here instead of a server-only base URL in ~20 files.
const PUBLIC_API = 'https://api.endorfin.run';

export function register() {
  const internal = process.env.API_INTERNAL_URL?.replace(/\/$/, '');
  if (!internal || process.env.NEXT_RUNTIME !== 'nodejs') return;

  const original = globalThis.fetch;
  let warned = false;

  const wrapped: typeof fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : null;
    if (!url?.startsWith(PUBLIC_API + '/')) return original(input, init);

    return original(internal + url.slice(PUBLIC_API.length), init).catch((err) => {
      if (!warned) {
        warned = true;
        console.warn(`[instrumentation] ${internal} unreachable, using ${PUBLIC_API}:`, err?.cause ?? err);
      }
      return original(input, init);
    });
  };
  // Keep Next's __nextPatched marker so it doesn't patch fetch a second time.
  globalThis.fetch = Object.assign(wrapped, original);
}
