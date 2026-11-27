import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Booking } from '../../../core/models/booking';
import { RESOURCE_TYPE_LABELS, Resource } from '../../../core/models/resource';
import { BookingStatusBadge } from '../booking-status-badge/booking-status-badge';
import { ResourceVisual } from '../resource-visual/resource-visual';

/**
 * Presentational card of a booking (resource, time, quantity, notes...).
 * Each screen projects its own actions into it: cancel in "Les meves reserves",
 * approve/reject in "Aprovacions".
 */
@Component({
  selector: 'app-booking-card',
  imports: [DatePipe, ResourceVisual, BookingStatusBadge],
  templateUrl: './booking-card.html',
  styleUrl: './booking-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingCard {
  readonly booking = input.required<Booking>();
  readonly resource = input.required<Resource>();
  /** Formatted time, e.g. "dj., 26 de nov. · 09:00 – 11:00". */
  readonly when = input.required<string>();
  /** "8 places", "2 unitats"... or null for exclusive resources. */
  readonly quantity = input<string | null>(null);
  /** Name of the person who made the booking (shown to managers). */
  readonly requester = input<string | null>(null);
  /** The booking has already finished. */
  readonly past = input(false);

  protected readonly typeLabels = RESOURCE_TYPE_LABELS;
  protected readonly isPending = computed(() => this.booking().status === 'PENDING');
  protected readonly isClosed = computed(
    () => this.booking().status === 'REJECTED' || this.booking().status === 'CANCELLED',
  );
}
