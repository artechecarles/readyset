import { Booking } from './booking';
import { BookingMode } from './resource';

/** Availability of a resource during one period (an hourly slot or a whole day). */
export interface AvailabilityPeriod {
  readonly startAt: string;
  readonly endAt: string;
  /** People or units still free during the whole period (only APPROVED bookings count). */
  readonly remaining: number;
  /** The period has already started, so it can no longer be booked. */
  readonly isPast: boolean;
  /** Active resource, free capacity left and not in the past. */
  readonly available: boolean;
  /** APPROVED bookings overlapping the period: they explain why it is (partly) taken. */
  readonly blockingBookings: readonly Booking[];
  /** PENDING requests overlapping the period: shown for information, they don't block. */
  readonly pendingBookings: readonly Booking[];
}

export interface TimeRange {
  readonly startAt: string;
  readonly endAt: string;
}

export interface Availability {
  readonly resourceId: string;
  /** Start of the queried day (local 00:00) as ISO. */
  readonly date: string;
  readonly bookingMode: BookingMode;
  /** Max people/units at the same time (1 for exclusive resources). */
  readonly capacity: number;
  /** The whole day: used for full-day bookings. */
  readonly day: AvailabilityPeriod;
  /** One-hour slots within business hours. Empty for resources booked only by days. */
  readonly slots: readonly AvailabilityPeriod[];
  /** Consecutive available (future) slots merged into ranges (e.g. 11:00-15:00). */
  readonly freeRanges: readonly TimeRange[];
}
