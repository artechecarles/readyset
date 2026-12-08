import { Booking, BookingStatus } from '../models/booking';

// ---------------------------------------------------------------------------
// Date helpers: every demo date is relative to the day the app is loaded,
// so the data never becomes outdated.
// ---------------------------------------------------------------------------

const today = new Date();

/** ISO date for `dayOffset` days from today at the given local time. */
function at(dayOffset: number, hour: number, minute = 0): string {
  return new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + dayOffset,
    hour,
    minute,
  ).toISOString();
}

/** Interval for an hourly booking on a single day. */
function hours(dayOffset: number, from: number, to: number) {
  return { startAt: at(dayOffset, from), endAt: at(dayOffset, to) };
}

/** Interval for a full-day booking: 00:00 of the first day → 00:00 after the last day. */
function days(dayOffset: number, count = 1) {
  return { startAt: at(dayOffset, 0), endAt: at(dayOffset + count, 0) };
}

function booking(
  id: string,
  resourceId: string,
  userId: string,
  interval: { startAt: string; endAt: string },
  status: BookingStatus,
  quantity = 1,
): Booking {
  return { id, resourceId, userId, ...interval, quantity, status, createdAt: at(-3, 10) };
}

// ---------------------------------------------------------------------------
// Users: user-1, user-2, user-3 = Treballador 1, 2, 3 (employees) · user-4 Responsable 1 (manager)
// Treballador 2 and 3 start with no bookings, so they can be tested from scratch.
//
// Capacity rule: only APPROVED bookings consume capacity, so approved bookings never
// exceed it. PENDING bookings are shown as requests but don't block; they may overlap
// or exceed capacity and are re-checked against APPROVED bookings when approved.
// REJECTED and CANCELLED bookings are ignored.
// ---------------------------------------------------------------------------

export const DEMO_BOOKINGS: readonly Booking[] = [
  // --- Sala Montseny (8 people, exclusive) ---------------------------------
  // Today: busy 9-11 (approved); free the rest of the day.
  booking('booking-1', 'room-1', 'user-1', hours(0, 9, 11), 'APPROVED'),

  // --- Sala Pirineu (12 people, exclusive) ---------------------------------
  booking('booking-5', 'room-2', 'user-4', hours(1, 9, 10), 'APPROVED'),
  booking('booking-7', 'room-2', 'user-1', hours(-2, 11, 12), 'APPROVED'), // past booking

  // --- Espai Mediterrani (20 people, shared capacity) -----------------------
  // Today (approved): 9-13 → 8 taken · 13-17 → 4 taken.
  booking('booking-8', 'room-3', 'user-1', hours(0, 9, 13), 'APPROVED', 8),
  booking('booking-10', 'room-3', 'user-4', hours(0, 13, 17), 'APPROVED', 4),

  // --- Aula Delta (16 people, shared capacity) ------------------------------
  // Tomorrow 16-18: pending request for 8 people, it fits → it can be approved.
  booking('booking-13', 'room-5', 'user-1', hours(1, 16, 18), 'PENDING', 8),

  // --- Vehicles (full days) ------------------------------------------------
  booking('booking-14', 'vehicle-1', 'user-1', days(1), 'APPROVED'),
  booking('booking-16', 'vehicle-2', 'user-4', days(0), 'APPROVED'),
  booking('booking-18', 'vehicle-4', 'user-1', days(1), 'CANCELLED'),

  // --- Projector portàtil (3 units, hourly or daily) ------------------------
  // Today 10-12: 2 of 3 units approved.
  booking('booking-19', 'equipment-1', 'user-1', hours(0, 10, 12), 'APPROVED', 2),

  // --- Portàtil de préstec (5 units, daily) ---------------------------------
  // Tomorrow: pending request for 2 units, it fits → it can be approved.
  booking('booking-23', 'equipment-2', 'user-1', days(1), 'PENDING', 2),

  // --- Càmera de vídeo (1 unit) --------------------------------------------
  booking('booking-24', 'equipment-3', 'user-4', days(2), 'APPROVED'),
];
