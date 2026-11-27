import { DatePipe, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  LOCALE_ID,
  output,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { AvailabilityPeriod } from '../../../core/models/availability';
import { Booking } from '../../../core/models/booking';
import {
  CANCELLATION_POLICY_DESCRIPTIONS,
  CANCELLATION_POLICY_LABELS,
  RESOURCE_TYPE_LABELS,
  Resource,
} from '../../../core/models/resource';
import { AvailabilityService } from '../../../core/services/availability.service';
import { ClockService } from '../../../core/services/clock.service';
import { SessionService } from '../../../core/session/session.service';
import { BookingStatusBadge } from '../../../shared/ui/booking-status-badge/booking-status-badge';
import { Icon } from '../../../shared/ui/icon/icon';
import { BookingForm } from '../booking-form/booking-form';
import { formatBookingTime } from '../../../shared/utils/booking-format';
import { addDaysToDateInput, fromDateInputValue, toDateInputValue } from '../../../shared/utils/date-input';
import { getCapacityUnit, getResourceDetails } from '../resource-display';
import { ResourceVisual } from '../../../shared/ui/resource-visual/resource-visual';

type PeriodState = 'free' | 'partial' | 'full' | 'past' | 'inactive';

@Component({
  selector: 'app-resource-drawer',
  imports: [DatePipe, NgTemplateOutlet, Icon, ResourceVisual, BookingStatusBadge, BookingForm],
  templateUrl: './resource-drawer.html',
  styleUrl: './resource-drawer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closed.emit()',
  },
})
export class ResourceDrawer {
  readonly resource = input.required<Resource>();
  readonly closed = output<void>();

  private readonly availabilityService = inject(AvailabilityService);
  private readonly session = inject(SessionService);
  private readonly clock = inject(ClockService);
  private readonly locale = inject(LOCALE_ID);

  protected readonly typeLabels = RESOURCE_TYPE_LABELS;
  protected readonly policyLabels = CANCELLATION_POLICY_LABELS;
  protected readonly policyDescriptions = CANCELLATION_POLICY_DESCRIPTIONS;

  protected readonly selectedDate = signal(toDateInputValue(this.clock.now()));
  /** The drawer shows the detail or the booking form; it goes back to the detail when the resource changes. */
  protected readonly view = linkedSignal<Resource, 'detail' | 'form'>({
    source: this.resource,
    computation: () => 'detail',
  });
  protected readonly details = computed(() => getResourceDetails(this.resource()));

  /** Recalculated by AvailabilityService whenever the resource, the date or the bookings change. */
  protected readonly availability = toSignal(
    toObservable(
      computed(() => ({ id: this.resource().id, date: fromDateInputValue(this.selectedDate()) })),
    ).pipe(switchMap(({ id, date }) => this.availabilityService.getAvailability(id, date))),
  );

  /** Approved and pending bookings touching the selected day, in chronological order. */
  protected readonly dayBookings = computed(() => {
    const day = this.availability()?.day;
    if (!day) {
      return [];
    }
    return [...day.blockingBookings, ...day.pendingBookings].sort((a, b) =>
      a.startAt.localeCompare(b.startAt),
    );
  });

  protected changeDate(value: string): void {
    if (value) {
      this.selectedDate.set(value);
    }
  }

  protected shiftDate(days: number): void {
    this.selectedDate.update((date) => addDaysToDateInput(date, days));
  }

  protected periodState(period: AvailabilityPeriod, capacity: number): PeriodState {
    if (!this.resource().isActive) return 'inactive';
    if (period.remaining === 0) return 'full';
    if (period.isPast) return 'past';
    return period.remaining < capacity ? 'partial' : 'free';
  }

  protected periodLabel(period: AvailabilityPeriod, capacity: number): string {
    switch (this.periodState(period, capacity)) {
      case 'inactive':
        return 'Fora de servei';
      case 'full':
        return 'Ocupat';
      case 'past':
        return 'Ja no es pot reservar';
      default:
        return capacity > 1
          ? `${getCapacityUnit(this.resource(), period.remaining)} lliures de ${capacity}`
          : 'Lliure';
    }
  }

  protected capacityUnit(count: number): string {
    return getCapacityUnit(this.resource(), count);
  }

  protected userName(userId: string): string {
    return this.session.users.find((user) => user.id === userId)?.name ?? 'Usuari desconegut';
  }

  /** Time of a booking within the selected day: "09:00 – 11:00", "Dia complet" or a day range. */
  protected bookingTimeLabel(booking: Booking): string {
    return formatBookingTime(booking, this.locale, false);
  }

  protected pendingLabel(count: number): string {
    return count === 1 ? '1 pendent' : `${count} pendents`;
  }

  /** Percentage of capacity taken by approved bookings, for the occupancy bar. */
  protected occupancy(period: AvailabilityPeriod, capacity: number): number {
    return Math.round(((capacity - period.remaining) / capacity) * 100);
  }
}
