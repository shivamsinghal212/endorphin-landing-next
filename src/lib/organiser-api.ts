/**
 * Typed client for the organiser-scoped backend endpoints.
 * Mirrors `src/lib/admin-api.ts` but targets the non-admin `/api/v1/...` paths.
 * The bearer token comes from `useAdminToken()` — same JWT, different routes.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://api.endorfin.run';

export class OrganiserApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function orgFetch<T = unknown>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new OrganiserApiError(res.status, body);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Types ──────────────────────────────────────────────────────────────────

export type KycStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface Organiser {
  id: string;
  userId: string;
  displayName: string;
  brandLogoUrl: string | null;
  bioMd: string | null;
  contactEmail: string;
  contactPhone: string | null;
  gstNumber: string | null;
  businessName: string | null;
  kycStatus: KycStatus;
  eventsPublishedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrganiserCreate {
  displayName: string;
  brandLogoUrl?: string | null;
  bioMd?: string | null;
  contactEmail: string;
  contactPhone?: string | null;
  gstNumber?: string | null;
  businessName?: string | null;
}

export type OrganiserUpdate = Partial<OrganiserCreate>;

export type RegistrationFieldType =
  | 'text' | 'textarea' | 'select' | 'number'
  | 'date' | 'email' | 'phone' | 'multi_select';

export interface RegistrationFormField {
  id: string;
  label: string;
  type: RegistrationFieldType;
  required: boolean;
  options?: string[] | null;
  placeholder?: string | null;
  helpText?: string | null;
  bindToUserField?: 'name' | 'phone' | 'email' | null;
}

export interface DistanceCategory {
  id?: string;
  categoryName: string;
  fullTitle: string | null;
  price: number | null;
  discountedPrice: number | null;
  currency: string | null;
  inclusions: string[] | null;
  status: string | null;
  startDate: string | null;
  endDate: string | null;
  categoryStartTime: string | null;
  registrationStartDate: string | null;
  registrationEndDate: string | null;
  maxParticipants: number | null;
  startTime: string | null;
  isActive: boolean;
}

export type EventFormat = 'virtual' | 'in_person';
export type EventStatus =
  | 'draft'
  | 'pending_review'
  | 'live'
  | 'offline'
  | 'closed'
  | 'cancelled'
  | 'completed';

export interface OrganiserEvent {
  id: string;
  slug: string | null;
  title: string;
  // 'running' (default) or 'experience' (non-running activities). Drives
  // the public URL prefix and the wizard's wording.
  category: string;
  organiserId: string | null;
  /** Run club hosting this event — set at creation or attached later. */
  clubId: string | null;
  eventFormat: EventFormat;
  eventStatus: EventStatus;
  eventSourceType: string;
  coverImageUrl: string | null;
  imageUrl: string | null;
  galleryImages: string[] | null;
  descriptionMd: string | null;
  refundPolicyMd: string | null;
  termsMd: string | null;
  ngoName: string | null;
  ngoUrl: string | null;
  ngoLogoUrl: string | null;
  donationNoteMd: string | null;
  donationPercent: number | null;
  collectDob: boolean;
  collectGender: boolean;
  collectPhone: boolean;
  collectTshirt: boolean;
  tshirtSizes: string[] | null;
  collectAddress: boolean;
  requiresRunProof: boolean;
  shipsMedal: boolean;
  locationName: string | null;
  locationAddress: string | null;
  /** When the event itself happens. Non-null on the wire — the backend
   *  column is NOT NULL and derives a value when the caller omits one. */
  startTime: string;
  endTime: string | null;
  registrationOpenAt: string | null;
  registrationCloseAt: string | null;
  acceptingRegistrations: boolean;
  allowGroupBooking: boolean;
  resultWindowStart: string | null;
  resultWindowEnd: string | null;
  bibPrefix: string | null;
  accentColor: string | null;
  autoRefundOnCancel: boolean;
  refundDeadlineDays: number | null;
  registrationForm: RegistrationFormField[] | null;
  distanceCategories: DistanceCategory[];
  createdAt: string;
  updatedAt: string;
}

export interface OrganiserEventListItem {
  id: string;
  slug: string | null;
  title: string;
  eventFormat: EventFormat;
  eventStatus: EventStatus;
  coverImageUrl: string | null;
  startTime: string;
  registrationOpenAt: string | null;
  registrationCloseAt: string | null;
  // Backend (organiser_event_service.list_organiser_events) emits these
  // names — keep aligned so the dashboard doesn't render ₹NaN.
  registrationsCount: number;
  revenuePaise: number;
  // Razorpay processing fee + GST deducted from revenue, and the resulting
  // net payout (revenuePaise − platformFeePaise) the organiser receives.
  platformFeePaise: number;
  netPayoutPaise: number;
}

export interface OrganiserEventListResponse {
  items: OrganiserEventListItem[];
  total: number;
}

export interface DistanceCategoryIn {
  id?: string;
  categoryName: string;
  fullTitle?: string | null;
  price: number;
  currency?: string;
  inclusions?: string[] | null;
  maxParticipants?: number | null;
  startTime?: string | null;
  isActive?: boolean;
}

export interface OrganiserEventCreate {
  title: string;
  slug: string;
  category?: 'running' | 'experience';
  eventFormat: EventFormat;
  coverImageUrl?: string | null;
  galleryImages?: string[] | null;
  descriptionMd?: string | null;
  refundPolicyMd?: string | null;
  termsMd?: string | null;
  ngoName?: string | null;
  ngoUrl?: string | null;
  ngoLogoUrl?: string | null;
  donationNoteMd?: string | null;
  donationPercent?: number | null;
  collectDob?: boolean;
  collectGender?: boolean;
  collectPhone?: boolean;
  collectTshirt?: boolean;
  tshirtSizes?: string[] | null;
  collectAddress?: boolean;
  requiresRunProof?: boolean;
  shipsMedal?: boolean;
  locationName?: string | null;
  locationAddress?: string | null;
  registrationOpenAt?: string | null;
  registrationCloseAt?: string | null;
  acceptingRegistrations?: boolean;
  allowGroupBooking?: boolean;
  resultWindowStart?: string | null;
  resultWindowEnd?: string | null;
  bibPrefix?: string | null;
  accentColor?: string | null;
  autoRefundOnCancel?: boolean;
  refundDeadlineDays?: number | null;
  registrationForm?: RegistrationFormField[] | null;
  distanceCategories: DistanceCategoryIn[];
}

export type OrganiserEventUpdate = Partial<OrganiserEventCreate>;

export interface EventStatsByDistance {
  distanceCategoryId: string;
  name: string;
  count: number;
  revenuePaise: number;
}

export interface EventStats {
  registrationsCount: number;
  paidCount: number;
  verifiedCount: number;
  revenuePaise: number;
  discountPaise: number;
  refundPaise: number;
  // Razorpay processing fee + GST deducted from revenue, and the resulting
  // net payout (revenuePaise − platformFeePaise) the organiser receives.
  platformFeePaise: number;
  netPayoutPaise: number;
  byDistance: EventStatsByDistance[];
}

export interface Coupon {
  id: string;
  eventId: string;
  code: string;
  discountPercent: number;
  maxUses: number | null;
  usedCount: number;
  validFrom: string | null;
  validUntil: string | null;
  appliesToDistanceIds: string[] | null;
  status: 'active' | 'paused' | 'expired';
  createdAt: string;
  updatedAt: string;
}

export interface CouponCreate {
  code: string;
  discountPercent: number;
  maxUses?: number | null;
  validFrom?: string | null;
  validUntil?: string | null;
  appliesToDistanceIds?: string[] | null;
  status?: 'active' | 'paused';
}

export type CouponUpdate = Partial<CouponCreate>;

export interface RegistrationRow {
  id: string;
  userId: string;
  eventId: string;
  distanceCategoryId: string | null;
  tshirtSize: string | null;
  shippingAddress: Record<string, unknown> | null;
  formData: Record<string, unknown> | null;
  amountPaid: number | null;
  currency: string | null;
  couponId: string | null;
  discountAmount: number;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded' | 'free';
  registrationStatus: 'registered' | 'cancelled' | 'disqualified' | 'completed';
  resultStatus: 'not_submitted' | 'submitted' | 'verified' | 'rejected';
  medalStatus: 'not_applicable' | 'pending' | 'dispatched' | 'delivered';
  bibNumber: string | null;
  // Group-booking line items carry the attendee's own identity (distinct
  // from the buyer in `user`) plus the shared booking code. Null/absent for
  // single registrations.
  bookingId?: string | null;
  bookingCode?: string | null;
  attendeeName?: string | null;
  attendeeEmail?: string | null;
  attendeePhone?: string | null;
  // Gate check-in arrival time (ISO); null until scanned in at the venue.
  checkedInAt?: string | null;
  createdAt: string;
  updatedAt: string;
  // backend merges these in for the dashboard rendering
  user?: {
    id: string;
    name: string | null;
    email: string | null;
    phone?: string | null;
    gender: string | null;
    birthdate: string | null;
    city: string | null;
  };
}

export interface RegistrationListResponse {
  items: RegistrationRow[];
  total: number;
}

export interface RegistrationsFilters {
  paymentStatus?: string;
  resultStatus?: string;
  distanceId?: string;
  search?: string;
  checkedIn?: boolean;
  limit?: number;
  offset?: number;
}

// ── Organiser profile ──────────────────────────────────────────────────────

export const onboardOrganiser = (token: string, body: OrganiserCreate) =>
  orgFetch<Organiser>(`/organisers`, token, {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const getMyOrganiser = async (token: string): Promise<Organiser | null> => {
  try {
    return await orgFetch<Organiser>(`/organisers/me`, token);
  } catch (e) {
    if (e instanceof OrganiserApiError && e.status === 404) return null;
    throw e;
  }
};

export const updateMyOrganiser = (token: string, body: OrganiserUpdate) =>
  orgFetch<Organiser>(`/organisers/me`, token, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

// ── Organiser events ───────────────────────────────────────────────────────

export const getOrganiserEvent = (token: string, eventId: string) =>
  orgFetch<OrganiserEvent>(`/organiser/events/${eventId}`, token);

export const updateOrganiserEvent = (
  token: string,
  eventId: string,
  body: OrganiserEventUpdate,
) =>
  orgFetch<OrganiserEvent>(`/organiser/events/${eventId}`, token, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

export const submitEventForReview = (token: string, eventId: string) =>
  orgFetch<OrganiserEvent>(`/organiser/events/${eventId}/submit`, token, {
    method: 'POST',
  });

// Soft-delete a draft event (backend flips event_status to 'deleted').
export const deleteOrganiserEvent = (token: string, eventId: string) =>
  orgFetch<void>(`/organiser/events/${eventId}`, token, { method: 'DELETE' });

// Take a live event offline (hidden from all public listings) or bring it back.
export const setOrganiserEventOnline = (
  token: string,
  eventId: string,
  online: boolean,
) =>
  orgFetch<OrganiserEvent>(`/organiser/events/${eventId}/visibility`, token, {
    method: 'POST',
    body: JSON.stringify({ online }),
  });

export const getEventStats = (token: string, eventId: string) =>
  orgFetch<EventStats>(`/organiser/events/${eventId}/stats`, token);

export const listEventRegistrations = (
  token: string,
  eventId: string,
  filters: RegistrationsFilters = {},
) => {
  const q = new URLSearchParams();
  if (filters.paymentStatus) q.set('payment_status', filters.paymentStatus);
  if (filters.resultStatus) q.set('result_status', filters.resultStatus);
  if (filters.distanceId) q.set('distance_id', filters.distanceId);
  if (filters.search) q.set('search', filters.search);
  if (filters.checkedIn != null) q.set('checked_in', String(filters.checkedIn));
  if (filters.limit != null) q.set('limit', String(filters.limit));
  if (filters.offset != null) q.set('offset', String(filters.offset));
  const qs = q.toString();
  return orgFetch<RegistrationListResponse>(
    `/organiser/events/${eventId}/registrations${qs ? `?${qs}` : ''}`,
    token,
  );
};

// ── Refunds ────────────────────────────────────────────────────────────────

export interface Refund {
  id: string;
  paymentId: string;
  razorpayRefundId: string;
  amount: number;
  status: 'pending' | 'processed' | 'failed';
  reason: string | null;
  initiatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export const initiateRefund = (
  token: string,
  eventId: string,
  registrationId: string,
  body: { amountPaise?: number; reason?: string },
) =>
  orgFetch<Refund>(
    `/organiser/events/${eventId}/registrations/${registrationId}/refund`,
    token,
    { method: 'POST', body: JSON.stringify(body) },
  );

// ── Coupons ────────────────────────────────────────────────────────────────

export const listCoupons = (token: string, eventId: string) =>
  orgFetch<Coupon[]>(`/organiser/events/${eventId}/coupons`, token);

export const createCoupon = (token: string, eventId: string, body: CouponCreate) =>
  orgFetch<Coupon>(`/organiser/events/${eventId}/coupons`, token, {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const updateCoupon = (
  token: string,
  eventId: string,
  couponId: string,
  body: CouponUpdate,
) =>
  orgFetch<Coupon>(`/organiser/events/${eventId}/coupons/${couponId}`, token, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

export const deleteCoupon = (token: string, eventId: string, couponId: string) =>
  orgFetch<void>(`/organiser/events/${eventId}/coupons/${couponId}`, token, {
    method: 'DELETE',
  });

// ── Super-admin review (event_status transitions) ─────────────────────────

/** Slim shape from GET /admin/events/pending — backend returns the full
 *  EventResponse, but the studio review queue only needs these fields. */
export interface PendingReviewEvent {
  id: string;
  slug: string | null;
  title: string;
  eventFormat: 'virtual' | 'in_person' | null;
  coverImageUrl: string | null;
  imageUrl: string | null;
  description: string | null;
  organiserId: string | null;
  registrationOpenAt: string | null;
  createdAt: string;
}

export const listPendingReviewEvents = (token: string) =>
  orgFetch<PendingReviewEvent[]>(`/admin/events/pending`, token);

export const approveEvent = (token: string, eventId: string) =>
  orgFetch<OrganiserEvent>(`/admin/events/${eventId}/approve`, token, {
    method: 'POST',
  });

export const rejectEvent = (token: string, eventId: string, reason?: string) =>
  orgFetch<OrganiserEvent>(`/admin/events/${eventId}/reject`, token, {
    method: 'POST',
    body: JSON.stringify({ reason: reason ?? null }),
  });

// ── Mark registration as failed (organiser cleanup of stuck rows) ─────────

export interface CancelRegistrationResponse {
  id: string;
  paymentStatus: RegistrationRow['paymentStatus'];
  registrationStatus: RegistrationRow['registrationStatus'];
}

/** `withoutRefund` is the explicit confirmation the backend requires to
 *  cancel a PAID registration — the spot is released, the captured payment
 *  stays with the organiser. */
export const cancelRegistration = (
  token: string,
  eventId: string,
  registrationId: string,
  reason?: string,
  withoutRefund?: boolean,
) =>
  orgFetch<CancelRegistrationResponse>(
    `/organiser/events/${eventId}/registrations/${registrationId}/cancel`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({
        reason: reason ?? null,
        withoutRefund: withoutRefund ?? false,
      }),
    },
  );

// ── Gate check-in ────────────────────────────────────────────────────────────

/** Roster returned by both lookup and check-in — the attendees behind a
 *  scanned ticket, each with their `checkedInAt` state. */
export interface CheckInRoster {
  items: RegistrationRow[];
}

/** Resolve a scanned QR to its attendee roster. Pass exactly one of
 *  `registrationId` (single-ticket QR, `?id=`) or `bookingId` (group QR,
 *  `?booking=`). */
export const checkInLookup = (
  token: string,
  eventId: string,
  by: { registrationId?: string; bookingId?: string },
) => {
  const q = new URLSearchParams();
  if (by.registrationId) q.set('registration_id', by.registrationId);
  if (by.bookingId) q.set('booking_id', by.bookingId);
  return orgFetch<CheckInRoster>(
    `/organiser/events/${eventId}/check-in/lookup?${q.toString()}`,
    token,
  );
};

/** Mark the selected attendees present. Idempotent server-side. */
export const checkInAttendees = (
  token: string,
  eventId: string,
  registrationIds: string[],
) =>
  orgFetch<CheckInRoster>(`/organiser/events/${eventId}/check-in`, token, {
    method: 'POST',
    body: JSON.stringify({ registrationIds }),
  });

// ── Unified event creation (/studio/*) ─────────────────────────────────────
// The composer's surface. Distinct from the `/organiser/events` calls above
// in exactly one way that matters: these work for a signed-in user with no
// organiser profile. Everything after creation still goes through the
// organiser endpoints — the backend widened who may manage an event rather
// than growing a second set of manage routes.

/** localStorage key for the composer draft. Written from the first keystroke
 *  so the draft survives a refresh and the sign-in round-trip. */
export const STUDIO_EVENT_DRAFT_KEY = 'studio:event-draft';
/** Session flag: /create should press Create on that draft as soon as it opens. Holds the cover to use as a JPEG data URL, or "1" for none. */
export const STUDIO_EVENT_GO_KEY = 'studio:event-go';

export interface StudioEventCreate {
  title: string;
  startTime: string;
  endTime?: string | null;
  eventFormat?: EventFormat;
  category?: 'running' | 'experience';
  coverImageUrl?: string | null;
  descriptionMd?: string | null;
  locationName?: string | null;
  locationAddress?: string | null;
  /** Only set when a Google Places suggestion was picked. */
  latitude?: number | null;
  longitude?: number | null;
  /** 0 = free. A ₹0 ticket registers without touching Razorpay. */
  price?: number;
  currency?: string;
  capacity?: number | null;
  /** Max 20 chars — the distance-category column is narrow. */
  ticketName?: string;
  clubId?: string | null;
}

export const createStudioEvent = (token: string, body: StudioEventCreate) =>
  orgFetch<OrganiserEvent>(`/studio/events`, token, {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const listStudioEvents = (
  token: string,
  params: { status?: string; limit?: number; offset?: number } = {},
) => {
  const q = new URLSearchParams();
  if (params.status) q.set('status', params.status);
  if (params.limit != null) q.set('limit', String(params.limit));
  if (params.offset != null) q.set('offset', String(params.offset));
  const qs = q.toString();
  return orgFetch<OrganiserEventListResponse>(
    `/studio/events${qs ? `?${qs}` : ''}`,
    token,
  );
};

/** Attach a hosting run club, or pass `null` to detach. */
export const setStudioEventClub = (
  token: string,
  eventId: string,
  clubId: string | null,
) =>
  orgFetch<OrganiserEvent>(`/studio/events/${eventId}/club`, token, {
    method: 'PUT',
    body: JSON.stringify({ clubId }),
  });

// ── Payout bank account ────────────────────────────────────────────────────

/** 'none' → nothing submitted; 'processing' → details received, Razorpay
 *  account being linked by hand; 'active' → payouts are automatic. The
 *  account number only ever comes back as its last 4 digits. */
export interface PayoutAccount {
  status: 'none' | 'processing' | 'active';
  beneficiaryName: string | null;
  accountLast4: string | null;
  ifsc: string | null;
}

export interface PayoutAccountSubmit {
  beneficiaryName: string;
  accountNumber: string;
  ifsc: string;
  pan: string;
}

export const getPayoutAccount = (token: string, eventId: string) =>
  orgFetch<PayoutAccount>(`/organiser/events/${eventId}/payout-account`, token);

export const submitPayoutAccount = (
  token: string,
  eventId: string,
  body: PayoutAccountSubmit,
) =>
  orgFetch<PayoutAccount>(`/organiser/events/${eventId}/payout-account`, token, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
