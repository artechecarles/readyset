import { inject, Injectable } from '@angular/core';
import { combineLatest, map, Observable } from 'rxjs';
import { Availability, AvailabilityPeriod, TimeRange } from '../models/availability';
import { Booking } from '../models/booking';
import { Resource } from '../models/resource';
import {
  BUSINESS_HOURS,
  consumesCapacity,
  getBookingMode,
  getCapacity,
  overlaps,
  peakUsage,
} from './booking-rules';
import { BookingService } from './booking.service';
import { ClockService } from './clock.service';
import { ResourceService } from './resource.service';

/**
 * Computes the availability of a resource for a given day from the current bookings.
 * It's live: it re-emits whenever bookings change (create, approve, cancel...) or the
 * simulated date changes.
 */
@Injectable({ providedIn: 'root' })
export class AvailabilityService {
  private readonly bookingService = inject(BookingService);
  private readonly resources = inject(ResourceService);
  private readonly clock = inject(ClockService);

  /** GET /api/resources/:id/availability?date=YYYY-MM-DD — `undefined` if the resource doesn't exist. */
  getAvailability(resourceId: string, date: Date): Observable<Availability | undefined> {
    return combineLatest([this.bookingService.getBookings(), this.clock.changes$]).pipe(
      map(([bookings]) => {
        const resource = this.resources.findById(resourceId);
        return resource && this.calculate(resource, bookings, date, this.clock.now());
      }),
    );
  }

  private calculate(
    resource: Resource,
    allBookings: readonly Booking[],
    date: Date,
    now: Date,
  ): Availability {
    const bookings = allBookings.filter((booking) => booking.resourceId === resource.id);
    const approved = bookings.filter(consumesCapacity);
    const pending = bookings.filter((booking) => booking.status === 'PENDING');
    const capacity = getCapacity(resource);
    const bookingMode = getBookingMode(resource);

    const periodAvailability = (startAt: string, endAt: string): AvailabilityPeriod => {
      const period = { startAt, endAt };
      const remaining = Math.max(0, capacity - peakUsage(approved, period));
      const isPast = new Date(startAt) < now;
      return {
        startAt,
        endAt,
        remaining,
        isPast,
        available: resource.isActive && remaining > 0 && !isPast,
        blockingBookings: approved.filter((booking) => overlaps(booking, period)),
        pendingBookings: pending.filter((booking) => overlaps(booking, period)),
      };
    };

    const atHour = (hour: number) =>
      new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour).toISOString();

    const slots: AvailabilityPeriod[] = [];
    if (bookingMode !== 'DAILY') {
      for (let hour = BUSINESS_HOURS.start; hour < BUSINESS_HOURS.end; hour++) {
        slots.push(periodAvailability(atHour(hour), atHour(hour + 1)));
      }
    }

    return {
      resourceId: resource.id,
      date: atHour(0),
      bookingMode,
      capacity,
      day: periodAvailability(atHour(0), atHour(24)),
      slots,
      freeRanges: mergeAvailableSlots(slots),
    };
  }
}

/** Joins consecutive available slots: 11-12, 12-13, 13-14 → 11-14. */
function mergeAvailableSlots(slots: readonly AvailabilityPeriod[]): TimeRange[] {
  const ranges: TimeRange[] = [];
  for (const slot of slots.filter((s) => s.available)) {
    const last = ranges.at(-1);
    if (last && last.endAt === slot.startAt) {
      ranges[ranges.length - 1] = { startAt: last.startAt, endAt: slot.endAt };
    } else {
      ranges.push({ startAt: slot.startAt, endAt: slot.endAt });
    }
  }
  return ranges;
}
