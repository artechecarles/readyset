import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BOOKING_STATUS_LABELS, BookingStatus } from '../../../core/models/booking';

const STATUS_TONE: Record<BookingStatus, string> = {
  APPROVED: 'badge--success',
  PENDING: 'badge--warning',
  REJECTED: 'badge--danger',
  CANCELLED: '',
};

@Component({
  selector: 'app-booking-status-badge',
  template: `<span class="badge badge--dot" [class]="tone()">{{ label() }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingStatusBadge {
  readonly status = input.required<BookingStatus>();

  protected readonly label = computed(() => BOOKING_STATUS_LABELS[this.status()]);
  protected readonly tone = computed(() => STATUS_TONE[this.status()]);
}
