export type BookingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

/**
 * A booking of a resource for the half-open interval [startAt, endAt).
 *
 * - Dates are ISO 8601 strings (`Date.prototype.toISOString()`), so they serialize like a REST API
 *   would and can be compared after parsing.
 * - Hourly bookings use the exact times (e.g. 09:00 → 11:00).
 * - Full-day bookings go from 00:00 of the first day to 00:00 of the day after the last one.
 *   This way every booking is just an interval and overlap checks are the same for all types.
 */
export interface Booking {
  readonly id: string;
  readonly resourceId: string;
  readonly userId: string;
  readonly startAt: string;
  readonly endAt: string;
  /**
   * People (shared rooms) or units (equipment) taken by this booking.
   * Always 1 for exclusive resources, so capacity checks can always add quantities up.
   */
  readonly quantity: number;
  readonly status: BookingStatus;
  /** Optional comments from the requester (e.g. purpose of the booking). */
  readonly notes?: string;
  readonly createdAt: string;
  readonly updatedAt?: string;
}

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: 'Pendent',
  APPROVED: 'Aprovada',
  REJECTED: 'Rebutjada',
  CANCELLED: 'Cancel·lada',
};
