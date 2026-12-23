export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://api.endorfin.run';

export class ApiError extends Error {
  constructor(public status: number, message: string, public detail?: unknown) {
    super(message);
  }
}

async function parseError(res: Response): Promise<never> {
  let detail: unknown = undefined;
  let message = res.statusText;
  try {
    const body = await res.json();
    detail = body?.detail ?? body;
    if (typeof detail === 'string') message = detail;
    else if (detail && typeof detail === 'object' && 'message' in detail) {
      message = String((detail as { message: unknown }).message);
    }
  } catch {
    /* non-JSON body */
  }
  throw new ApiError(res.status, message, detail);
}

async function api<T = unknown>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      // Web sign-ins get a token exempt from the app's one-device rule.
      'X-Client': 'web',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    cache: 'no-store',
  });
  if (!res.ok) await parseError(res);
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ─── Types ────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  pictureUrl: string | null;
  city: string | null;
  authProvider: 'google' | 'email';
  isEmailVerified: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  user: User;
}

export interface OtpResponse {
  message: string;
}

export interface DistanceCategory {
  id: string;
  categoryName: string;
  status: string | null;
  fullTitle: string | null;
  price: number | null;
  discountedPrice: number | null;
  couponCode: string | null;
  currency: string | null;
  inclusions: string[] | null;
  categoryStartTime: string | null;
  registrationStartDate: string | null;
  registrationEndDate: string | null;
  // Per-tier capacity cap (paid/organiser events). Used as a soft cap on
  // the group-booking quantity stepper; the backend is authoritative on
  // sold-out.
  maxParticipants?: number | null;
}

export interface Event {
  id: string;
  slug: string | null;
  source: string;
  sourceId: string;
  title: string;
  description: string | null;
  fullDescription: string | null;
  category: string;
  imageUrl: string | null;
  galleryImages: string[] | null;
  locationName: string | null;
  locationAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  startTime: string;
  endTime: string | null;
  organizerName: string | null;
  organizerEmail: string | null;
  organizerPhone: string | null;
  organizerLogoUrl?: string | null;
  maxParticipants: number | null;
  totalTicketsSold: number | null;
  priceMin: number | null;
  currency: string | null;
  eventType: string | null;
  sportsType: string | null;
  website: string | null;
  registrationUrl: string | null;
  registrationEndDate: string | null;
  venueName: string | null;
  soldOut: boolean;
  isFeatured: boolean;
  avgRating: number | null;
  visibility: string;
  eventStatus: string;
  eventSourceType: string;
  pace: string | null;
  distanceCategories: DistanceCategory[];
  isGoing: boolean;
  goingCount: number;
  participantStatus: string | null;
  // Coupon (auth-gated):
  couponCode: string | null;
  couponDiscountPercent: number | null;
  hasCoupon: boolean;
  // ─── Paid-events / organiser-published fields ─────────────────────────
  // Populated for events with `eventSourceType === 'organizer'`. Null /
  // default for legacy imported events. Backend's `from_orm_event` always
  // emits these (with sensible defaults), so they're safe to read but
  // only meaningful on organiser-published rows.
  eventFormat?: 'virtual' | 'in_person' | null;
  coverImageUrl?: string | null;
  descriptionMd?: string | null;
  refundPolicyMd?: string | null;
  termsMd?: string | null;
  // Charity / NGO donation (opt-in). `ngoName` set ⇒ charity event.
  ngoName?: string | null;
  ngoUrl?: string | null;
  ngoLogoUrl?: string | null;
  donationNoteMd?: string | null;
  donationPercent?: number | null;
  acceptingRegistrations?: boolean;
  registrationOpenAt?: string | null;
  registrationCloseAt?: string | null;
  resultWindowStart?: string | null;
  resultWindowEnd?: string | null;
  // When true, the registration page renders the multi-ticket (group)
  // booking cart instead of the single-registration flow.
  allowGroupBooking?: boolean;
  bibPrefix?: string | null;
  accentColor?: string | null;
  // Built-in collection toggles + custom-form config from the wizard.
  collectDob?: boolean;
  collectPhone?: boolean;
  collectGender?: boolean;
  collectTshirt?: boolean;
  tshirtSizes?: string[] | null;
  collectAddress?: boolean;
  requiresRunProof?: boolean;
  shipsMedal?: boolean;
  registrationForm?: Array<{
    id: string;
    label: string;
    type: 'text' | 'textarea' | 'select' | 'number' | 'date' | 'email' | 'phone' | 'multi_select';
    required: boolean;
    options?: string[] | null;
    placeholder?: string | null;
    helpText?: string | null;
    bindToUserField?: 'name' | 'phone' | 'email' | null;
  }> | null;
}

// ─── Auth ─────────────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    api<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    api<OtpResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  verifyOtp: (email: string, otp: string) =>
    api<AuthResponse>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  resendOtp: (email: string) =>
    api<OtpResponse>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  google: (idToken: string) =>
    api<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    }),

  forgotPassword: (email: string) =>
    api<OtpResponse>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    api<OtpResponse>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    }),
};

// ─── Events ───────────────────────────────────────────────────────────────

export const eventsApi = {
  getBySlug: (slug: string, token?: string) =>
    api<Event>(`/events/by-slug/${encodeURIComponent(slug)}`, { token }),

  getById: (id: string, token?: string) =>
    api<Event>(`/events/${id}`, { token }),
};

// ─── Clubs (membership + RSVP) ────────────────────────────────────────────

export type MyMembershipStatus =
  | 'none'
  | 'pending'
  | 'active'
  | 'removed'
  | 'rejected';

export type ClubRole = 'owner' | 'admin' | 'member';

export interface MyMembership {
  status: MyMembershipStatus;
  role: ClubRole | null;
  requestId: string | null;
  joinedAt: string | null;
}

export interface JoinClubResponse {
  status: 'pending' | 'active';
  requestId: string | null;
}

export interface ClaimClubResponse {
  status: 'pending';
  requestId: string | null;
}

export interface RsvpToggleResponse {
  rsvp: {
    id: string;
    clubEventId: string;
    userId: string;
    status: string;
    createdAt: string;
    updatedAt: string;
  };
  goingCount: number;
}

export interface ClubSummary {
  slug: string;
  name: string;
  city: string;
}

export interface MyClubMembership {
  status: 'active' | 'pending';
  role: ClubRole | null;
  requestId: string | null;
}

export interface MyClubClaim {
  status: 'pending';
  requestId: string;
}

export interface MyClubSummary extends ClubSummary {
  isClaimed?: boolean;
  membership: MyClubMembership | null;
  claim: MyClubClaim | null;
}

/** How a "list your club" form names the club. */
export type OnboardClub = { instagramHandle: string } | { clubName: string };

export const clubsApi = {
  getMyMembership: (slug: string, token: string) =>
    api<MyMembership>(`/clubs/${encodeURIComponent(slug)}/my-membership`, {
      token,
    }),

  /**
   * Returns clubs the user is an active member of. `role=all` includes
   * regular members; `role=admin` (default on the backend) only returns
   * clubs the user can manage. With `includePending=true`, the response
   * also includes clubs the user has a pending claim/join request on.
   */
  listMyClubs: (
    token: string,
    role: 'all' | 'admin' = 'all',
    opts: { includePending?: boolean } = {},
  ) => {
    const params = new URLSearchParams({ role });
    if (opts.includePending) params.set('include_pending', 'true');
    return api<MyClubSummary[]>(`/clubs/mine?${params.toString()}`, { token });
  },

  joinClub: (
    slug: string,
    formData: Record<string, unknown> | null,
    token: string,
    instagramId?: string | null,
  ) =>
    api<JoinClubResponse>(`/clubs/${encodeURIComponent(slug)}/join`, {
      method: 'POST',
      body: JSON.stringify({ formData, instagramId: instagramId || null }),
      token,
    }),

  claimClub: (slug: string, token: string) =>
    api<ClaimClubResponse>(`/clubs/${encodeURIComponent(slug)}/claim`, {
      method: 'POST',
      token,
    }),

  leaveClub: (slug: string, token: string) =>
    api<void>(`/clubs/${encodeURIComponent(slug)}/leave`, {
      method: 'DELETE',
      token,
    }),

  cancelJoinRequest: (slug: string, token: string) =>
    api<void>(`/clubs/${encodeURIComponent(slug)}/join-request`, {
      method: 'DELETE',
      token,
    }),

  rsvp: (slug: string, eventId: string, token: string) =>
    api<RsvpToggleResponse>(
      `/clubs/${encodeURIComponent(slug)}/events/${encodeURIComponent(eventId)}/rsvp`,
      { method: 'POST', token },
    ),

  cancelRsvp: (slug: string, eventId: string, token: string) =>
    api<void>(
      `/clubs/${encodeURIComponent(slug)}/events/${encodeURIComponent(eventId)}/rsvp`,
      { method: 'DELETE', token },
    ),

  /** "List your club" lead capture. Auth-gated on the backend so every
   *  request carries a user we can reach out to. */
  submitOnboardRequest: (club: OnboardClub, token: string) =>
    api<{ id: string }>('/clubs/onboard-requests', {
      method: 'POST',
      body: JSON.stringify(club),
      token,
    }),
};

// ─── Kip founding-100 waitlist ────────────────────────────────────────────

export interface WaitlistStats {
  total: number;
  capacity: number;
  isOpen: boolean;
}

export interface WaitlistMe {
  joined: boolean;
  joinedAt: string | null;
}

export interface WaitlistJoinResponse {
  joined: boolean;
  total: number;
  capacity: number;
}

export const kipWaitlistApi = {
  getStats: () => api<WaitlistStats>('/kip-waitlist/stats'),
  getMe: (token: string) => api<WaitlistMe>('/kip-waitlist/me', { token }),
  join: (token: string) =>
    api<WaitlistJoinResponse>('/kip-waitlist/join', {
      method: 'POST',
      token,
    }),
};

// ─── Reminders (email + calendar invite) ──────────────────────────────────

export type ReminderEventType = 'race' | 'club_event';

export interface Reminder {
  id: string;
  eventType: ReminderEventType;
  eventId: string;
  remindAt: string;
  status: string;
  createdAt: string;
}

export const remindersApi = {
  list: (token: string) => api<Reminder[]>('/reminders', { token }),

  create: (eventType: ReminderEventType, eventId: string, token: string) =>
    api<Reminder>('/reminders', {
      method: 'POST',
      body: JSON.stringify({ eventType, eventId }),
      token,
    }),
};
