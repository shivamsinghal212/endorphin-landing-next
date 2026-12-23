const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://api.endorfin.run';
const PAGE_SIZE = 50;
// Hard cap so a runaway dataset can't blow up SSR. ~116 clubs in prod today.
const MAX_PAGES = 20;

/**
 * Fetch the FULL club list across every page.
 *
 * GET /api/v1/clubs returns a bare JSON array capped at 50 per page and
 * accepts ?page=&limit=. Unlike /events it carries no total-pages field,
 * so we loop until a page comes back short (< PAGE_SIZE) or empty.
 *
 * Callers that hit the bare endpoint once silently saw only the first 50
 * clubs — which 404'd city landers like /run-clubs/gurgaon (whose 2nd+
 * clubs had fallen onto page 2) the moment the directory grew past 50.
 */
export async function fetchAllClubsList<T = unknown>(
  revalidate = 3600,
): Promise<T[]> {
  const all: T[] = [];
  try {
    let page = 1;
    do {
      const res = await fetch(
        `${API_BASE}/api/v1/clubs?limit=${PAGE_SIZE}&page=${page}`,
        { next: { revalidate } },
      );
      if (!res.ok) break;
      const data = (await res.json()) as T[];
      if (!Array.isArray(data) || data.length === 0) break;
      all.push(...data);
      if (data.length < PAGE_SIZE) break;
      page += 1;
    } while (page <= MAX_PAGES);
  } catch {
    return all;
  }
  return all;
}

/**
 * Each club's newest run picture, by club slug. Clubs' own images are nearly
 * all logos; their runs carry real covers. Reads the newest runs across all
 * clubs in a few light calls instead of one heavy call per club.
 */
export async function fetchClubRunPhotos(revalidate = 3600): Promise<Map<string, string>> {
  const pages = await Promise.all(
    [0, 50, 100, 150].map(async (offset) => {
      try {
        const res = await fetch(
          `${API_BASE}/api/v1/discover/smart?kind=club_event&sort=newest&limit=50&offset=${offset}`,
          { next: { revalidate }, signal: AbortSignal.timeout(8000) },
        );
        if (!res.ok) return [];
        return ((await res.json()).items ?? []) as { clubSlug?: string; imageUrl?: string }[];
      } catch {
        return [];
      }
    }),
  );
  const photos = new Map<string, string>();
  for (const { clubSlug, imageUrl } of pages.flat()) {
    if (clubSlug && imageUrl && !photos.has(clubSlug)) photos.set(clubSlug, imageUrl);
  }
  return photos;
}
