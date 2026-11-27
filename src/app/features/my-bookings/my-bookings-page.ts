import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  LOCALE_ID,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { combineLatest, finalize, map, switchMap } from 'rxjs';
import { Booking, BookingStatus } from '../../core/models/booking';
import { Resource } from '../../core/models/resource';
import { AppPath } from '../../core/navigation/navigation';
import {
  getCapacity,
  validateCancellation,
  validateTransfer,
} from '../../core/services/booking-rules';
import { BookingService } from '../../core/services/booking.service';
import { ClockService } from '../../core/services/clock.service';
import { ResourceService } from '../../core/services/resource.service';
import { SessionService } from '../../core/session/session.service';
import { BookingCard } from '../../shared/ui/booking-card/booking-card';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Icon } from '../../shared/ui/icon/icon';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { formatBookingTime } from '../../shared/utils/booking-format';
import { normalizeText } from '../../shared/utils/text';
import { getCapacityUnit } from '../resources/resource-display';
import { TransferDialog } from './transfer-dialog/transfer-dialog';

type StatusFilter = 'ALL' | BookingStatus;

/** A booking of the active user, prepared for display. */
interface MyBookingItem {
  readonly booking: Booking;
  readonly resource: Resource;
  readonly when: string;
  readonly quantity: string | null;
  /** The booking hasn't finished yet. */
  readonly isUpcoming: boolean;
  /** PENDING or APPROVED: the only statuses with actions. */
  readonly isActive: boolean;
  /** Why it can't be cancelled (from the business rules), or null if it can. */
  readonly cancelBlockedReason: string | null;
  /** Whether it can be transferred now (same rule BookingService applies). */
  readonly canTransfer: boolean;
}

@Component({
  selector: 'app-my-bookings-page',
  imports: [NgTemplateOutlet, RouterLink, EmptyState, Icon, BookingCard, TransferDialog],
  templateUrl: './my-bookings-page.html',
  styleUrl: './my-bookings-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyBookingsPage {
  private readonly session = inject(SessionService);
  private readonly bookingService = inject(BookingService);
  private readonly resourceService = inject(ResourceService);
  private readonly clock = inject(ClockService);
  private readonly toast = inject(ToastService);
  private readonly locale = inject(LOCALE_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly resourcesPath = `/${AppPath.resources}`;
  protected readonly search = signal('');
  protected readonly statusFilter = signal<StatusFilter>('ALL');
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly cancellingId = signal<string | null>(null);
  /** Booking shown in the transfer dialog. */
  protected readonly transferTarget = signal<MyBookingItem | null>(null);
  protected readonly transferring = signal(false);
  /** Everyone except the current owner can receive a transfer. */
  protected readonly recipients = computed(() =>
    this.session.users.filter((user) => user.id !== this.session.currentUser().id),
  );

  protected readonly filterOptions: readonly { value: StatusFilter; label: string }[] = [
    { value: 'ALL', label: 'Totes' },
    { value: 'PENDING', label: 'Pendents' },
    { value: 'APPROVED', label: 'Aprovades' },
    { value: 'REJECTED', label: 'Rebutjades' },
    { value: 'CANCELLED', label: 'Cancel·lades' },
  ];

  /**
   * Bookings of the active user, prepared for display. Re-emits when the user switches,
   * when bookings change (e.g. after cancelling) or when the simulated date changes.
   */
  private readonly items = toSignal(
    toObservable(this.session.currentUser).pipe(
      switchMap((user) =>
        combineLatest([this.bookingService.getBookingsByUser(user.id), this.clock.changes$]),
      ),
      map(([bookings]) => this.toItems(bookings)),
    ),
    { initialValue: [] },
  );

  protected readonly hasBookings = computed(() => this.items().length > 0);

  protected readonly counts = computed(() => {
    const items = this.items();
    return Object.fromEntries(
      this.filterOptions.map(({ value }) => [
        value,
        value === 'ALL' ? items.length : items.filter((i) => i.booking.status === value).length,
      ]),
    ) as Record<StatusFilter, number>;
  });

  private readonly filtered = computed(() => {
    const term = normalizeText(this.search());
    const status = this.statusFilter();
    return this.items().filter(
      (item) =>
        (status === 'ALL' || item.booking.status === status) &&
        normalizeText(item.resource.name).includes(term),
    );
  });

  /** Upcoming first, soonest at the top. */
  protected readonly upcoming = computed(() =>
    this.filtered()
      .filter((item) => item.isUpcoming)
      .sort((a, b) => a.booking.startAt.localeCompare(b.booking.startAt)),
  );

  /** Past bookings afterwards, most recent first. */
  protected readonly past = computed(() =>
    this.filtered()
      .filter((item) => !item.isUpcoming)
      .sort((a, b) => b.booking.startAt.localeCompare(a.booking.startAt)),
  );

  /** Pending requests are "withdrawn", approved bookings are "cancelled". */
  protected actionLabel(item: MyBookingItem): string {
    return item.booking.status === 'PENDING' ? 'Retirar sol·licitud' : 'Cancel·lar reserva';
  }

  protected clearFilters(): void {
    this.search.set('');
    this.statusFilter.set('ALL');
  }

  protected cancel(item: MyBookingItem): void {
    const wasPending = item.booking.status === 'PENDING';
    this.cancellingId.set(item.booking.id);

    // BookingService validates again (owner, status, start time, policy) before cancelling.
    this.bookingService
      .cancelBooking(item.booking.id)
      .pipe(
        finalize(() => this.cancellingId.set(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.confirmingId.set(null);
          this.toast.show(
            wasPending
              ? `Sol·licitud retirada: ${item.resource.name}.`
              : `Reserva cancel·lada: ${item.resource.name}. El recurs torna a estar disponible.`,
          );
        },
        error: (error: Error) => {
          this.confirmingId.set(null);
          this.toast.show(error.message, 'error');
        },
      });
  }

  protected transfer(item: MyBookingItem, targetUserId: string): void {
    const target = this.session.users.find((user) => user.id === targetUserId);
    this.transferring.set(true);

    // BookingService validates owner, recipient, status and transfer policy.
    this.bookingService
      .transferBooking(item.booking.id, targetUserId)
      .pipe(
        finalize(() => {
          this.transferring.set(false);
          this.transferTarget.set(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () =>
          this.toast.show(`Reserva transferida a ${target?.name}: ${item.resource.name}.`),
        error: (error: Error) => this.toast.show(error.message, 'error'),
      });
  }

  private toItems(bookings: readonly Booking[]): MyBookingItem[] {
    const now = this.clock.now();
    return bookings.flatMap((booking) => {
      const resource = this.resourceService.findById(booking.resourceId);
      if (!resource) {
        return [];
      }
      const isActive = booking.status === 'PENDING' || booking.status === 'APPROVED';
      return {
        booking,
        resource,
        when: formatBookingTime(booking, this.locale),
        quantity:
          getCapacity(resource) > 1 ? getCapacityUnit(resource, booking.quantity) : null,
        isUpcoming: new Date(booking.endAt) > now,
        isActive,
        // Same rule BookingService applies when cancelling: the UI only reflects it.
        cancelBlockedReason: isActive ? validateCancellation(booking, resource, now) : null,
        canTransfer: validateTransfer(booking, resource, now) === null,
      };
    });
  }
}
