import { Booking } from '../models/booking';
import { BookingMode, CancellationPolicy, Resource } from '../models/resource';

/**
 * Business rules as pure functions (no Angular, no state), shared by BookingService and
 * AvailabilityService so every validation lives in one place.
 *
 * Validation functions return an error message in Catalan (shown in the UI) or `null` if valid.
 * Intervals are half-open [startAt, endAt): a booking ending at 11:00 doesn't overlap one at 11:00.
 */

/** Simulated network latency of the mock backend. */
export const MOCK_LATENCY_MS = 300;

/** Hourly bookings must fall within this range (local hours). */
export const BUSINESS_HOURS = { start: 8, end: 20 } as const;

export const MAX_NOTES_LENGTH = 300;

const HOUR_MS = 60 * 60 * 1000;

/** Hours before the start until which a booking can be cancelled. `null` = never. */
const CANCELLATION_DEADLINE_HOURS: Record<CancellationPolicy, number | null> = {
  FLEXIBLE: 1,
  MODERATE: 24,
  BLOCKED: null,
};

interface Interval {
  readonly startAt: string;
  readonly endAt: string;
}

const toMs = (iso: string): number => new Date(iso).getTime();

// ---------------------------------------------------------------------------
// Resource rules
// ---------------------------------------------------------------------------

/** Rooms are booked by hours, vehicles by days and equipment as configured. */
export function getBookingMode(resource: Resource): BookingMode {
  switch (resource.type) {
    case 'ROOM':
      return 'HOURLY';
    case 'VEHICLE':
      return 'DAILY';
    case 'EQUIPMENT':
      return resource.bookingMode;
  }
}

/** Max people/units that can be booked at the same time. */
export function getCapacity(resource: Resource): number {
  switch (resource.type) {
    case 'ROOM':
      return resource.sharedCapacity ? resource.capacity : 1;
    case 'VEHICLE':
      return 1;
    case 'EQUIPMENT':
      return resource.quantity;
  }
}

// ---------------------------------------------------------------------------
// Time & capacity
// ---------------------------------------------------------------------------

export function overlaps(a: Interval, b: Interval): boolean {
  return toMs(a.startAt) < toMs(b.endAt) && toMs(b.startAt) < toMs(a.endAt);
}

/** The booking has already started (it can no longer be approved, cancelled...). */
export function hasStarted(booking: Booking, now: Date): boolean {
  return now.getTime() >= toMs(booking.startAt);
}

/** A PENDING request a manager can still review: it hasn't started yet. */
export function isReviewable(booking: Booking, now: Date): boolean {
  return booking.status === 'PENDING' && !hasStarted(booking, now);
}

/** Only APPROVED bookings consume capacity; PENDING, REJECTED and CANCELLED don't. */
export function consumesCapacity(booking: Booking): boolean {
  return booking.status === 'APPROVED';
}

/**
 * Highest quantity used at the same time by `bookings` within the interval.
 * Usage only grows when a booking starts, so it's enough to check the interval start and
 * every booking start inside it.
 */
export function peakUsage(bookings: readonly Booking[], interval: Interval): number {
  const overlapping = bookings.filter((booking) => overlaps(booking, interval));
  const checkpoints = [
    toMs(interval.startAt),
    ...overlapping.map((booking) => toMs(booking.startAt)).filter((t) => t > toMs(interval.startAt)),
  ];

  return Math.max(
    0,
    ...checkpoints.map((t) =>
      overlapping
        .filter((booking) => toMs(booking.startAt) <= t && t < toMs(booking.endAt))
        .reduce((total, booking) => total + booking.quantity, 0),
    ),
  );
}

/** Checks that `quantity` still fits next to the APPROVED bookings of the resource. */
export function validateCapacity(
  resource: Resource,
  bookings: readonly Booking[],
  interval: Interval,
  quantity: number,
): string | null {
  const approved = bookings.filter(
    (booking) => booking.resourceId === resource.id && consumesCapacity(booking),
  );
  const remaining = getCapacity(resource) - peakUsage(approved, interval);

  if (quantity <= remaining) {
    return null;
  }
  if (remaining <= 0) {
    return 'El recurs ja està reservat en aquest interval.';
  }
  return remaining === 1
    ? 'Només queda 1 plaça o unitat lliure en aquest interval.'
    : `Només queden ${remaining} places o unitats lliures en aquest interval.`;
}

// ---------------------------------------------------------------------------
// Booking request validation
// ---------------------------------------------------------------------------

function isMidnight(date: Date): boolean {
  return date.getHours() === 0 && date.getMinutes() === 0 && date.getSeconds() === 0;
}

/** Whole days: from 00:00 of a day to 00:00 of a later day. */
export function isFullDayInterval(interval: Interval): boolean {
  const start = new Date(interval.startAt);
  const end = new Date(interval.endAt);
  return isMidnight(start) && isMidnight(end) && end > start;
}

/** Within a single day and inside business hours. */
export function isHourlyInterval(interval: Interval): boolean {
  const start = new Date(interval.startAt);
  const end = new Date(interval.endAt);
  const endHour = end.getHours() + end.getMinutes() / 60;
  return (
    start.toDateString() === end.toDateString() &&
    start.getHours() >= BUSINESS_HOURS.start &&
    endHour <= BUSINESS_HOURS.end
  );
}

export function validateInterval(resource: Resource, interval: Interval, now: Date): string | null {
  if (Number.isNaN(toMs(interval.startAt)) || Number.isNaN(toMs(interval.endAt))) {
    return 'Les dates no són vàlides.';
  }
  if (toMs(interval.startAt) >= toMs(interval.endAt)) {
    return 'La data o hora de fi ha de ser posterior a la d’inici.';
  }
  if (toMs(interval.startAt) < now.getTime()) {
    return 'No es poden fer reserves en el passat.';
  }

  const mode = getBookingMode(resource);
  const fullDay = isFullDayInterval(interval);
  const hourly = isHourlyInterval(interval);

  if (mode === 'DAILY' && !fullDay) {
    return 'Aquest recurs només es pot reservar per dies complets.';
  }
  if (mode === 'HOURLY' && !hourly) {
    return `Aquest recurs es reserva per hores dins d’un mateix dia (${BUSINESS_HOURS.start}:00-${BUSINESS_HOURS.end}:00).`;
  }
  if (mode === 'BOTH' && !fullDay && !hourly) {
    return `Reserva dies complets o un interval d’hores dins d’un mateix dia (${BUSINESS_HOURS.start}:00-${BUSINESS_HOURS.end}:00).`;
  }
  return null;
}

export function validateQuantity(resource: Resource, quantity: number): string | null {
  const capacity = getCapacity(resource);
  if (!Number.isInteger(quantity) || quantity < 1) {
    return 'La quantitat ha de ser un nombre enter positiu.';
  }
  if (capacity === 1 && quantity !== 1) {
    return 'Aquest recurs no permet reservar més d’una unitat.';
  }
  if (quantity > capacity) {
    return `La quantitat màxima per a aquest recurs és ${capacity}.`;
  }
  return null;
}

export function validateNotes(notes: string): string | null {
  return notes.length > MAX_NOTES_LENGTH
    ? `Les observacions no poden superar els ${MAX_NOTES_LENGTH} caràcters.`
    : null;
}

// ---------------------------------------------------------------------------
// Cancellation & transfer policies
// ---------------------------------------------------------------------------

function isActiveBooking(booking: Booking): boolean {
  return booking.status === 'PENDING' || booking.status === 'APPROVED';
}

/**
 * - A PENDING request can be withdrawn at any time before it starts (it holds no capacity).
 * - An APPROVED booking follows the resource policy: FLEXIBLE until 1 h before,
 *   MODERATE until 24 h before, BLOCKED never.
 */
export function validateCancellation(booking: Booking, resource: Resource, now: Date): string | null {
  if (!isActiveBooking(booking)) {
    return 'Aquesta reserva ja no està activa.';
  }
  if (now.getTime() >= toMs(booking.startAt)) {
    return 'La reserva ja ha començat i no es pot cancel·lar.';
  }
  if (booking.status === 'PENDING') {
    return null;
  }

  const deadlineHours = CANCELLATION_DEADLINE_HOURS[resource.cancellationPolicy];
  if (deadlineHours === null) {
    return 'La política d’aquest recurs (bloquejada) no permet cancel·lar la reserva.';
  }
  if (now.getTime() > toMs(booking.startAt) - deadlineHours * HOUR_MS) {
    // FLEXIBLE and MODERATE bookings can still be transferred (see validateTransfer).
    return `Només es pot cancel·lar fins a ${deadlineHours} h abans de l’inici. Encara la pots transferir a un altre usuari.`;
  }
  return null;
}

/**
 * Only APPROVED bookings can be transferred to another user:
 * - FLEXIBLE: any time until the booking ends.
 * - MODERATE: only during the last 24 h before the start (when it can no longer be cancelled).
 * - BLOCKED: never.
 */
export function validateTransfer(booking: Booking, resource: Resource, now: Date): string | null {
  if (booking.status !== 'APPROVED') {
    return 'Només es poden transferir reserves aprovades.';
  }

  switch (resource.cancellationPolicy) {
    case 'BLOCKED':
      return 'La política d’aquest recurs (bloquejada) no permet transferir la reserva.';
    case 'FLEXIBLE':
      return now.getTime() >= toMs(booking.endAt) ? 'La reserva ja ha finalitzat.' : null;
    case 'MODERATE': {
      const deadline = CANCELLATION_DEADLINE_HOURS.MODERATE ?? 0;
      if (now.getTime() >= toMs(booking.startAt)) {
        return 'La reserva ja ha començat i no es pot transferir.';
      }
      if (now.getTime() <= toMs(booking.startAt) - deadline * HOUR_MS) {
        return `Es pot transferir durant les últimes ${deadline} h abans de l’inici. Ara encara la pots cancel·lar.`;
      }
      return null;
    }
  }
}
