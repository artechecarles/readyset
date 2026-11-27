import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  LOCALE_ID,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, finalize, map, Observable } from 'rxjs';
import { Booking } from '../../core/models/booking';
import { Resource } from '../../core/models/resource';
import {
  consumesCapacity,
  getCapacity,
  overlaps,
  validateCapacity,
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
import { getCapacityUnit } from '../resources/resource-display';

type ApprovalFilter = 'ALL' | 'APPROVABLE' | 'CONFLICT';
type Decision = 'approve' | 'reject';

/** A pending request prepared for the manager. */
interface ApprovalItem {
  readonly booking: Booking;
  readonly resource: Resource;
  readonly requester: string;
  readonly when: string;
  readonly quantity: string | null;
  /** Why it can't be approved right now (same check as BookingService.approveBooking), or null. */
  readonly conflict: string | null;
  /** APPROVED bookings overlapping the request: they explain the conflict. */
  readonly overlapping: readonly { name: string; when: string }[];
}

@Component({
  selector: 'app-approvals-page',
  imports: [NgTemplateOutlet, EmptyState, Icon, BookingCard],
  templateUrl: './approvals-page.html',
  styleUrl: './approvals-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovalsPage {
  protected readonly session = inject(SessionService);
  private readonly bookingService = inject(BookingService);
  private readonly resourceService = inject(ResourceService);
  private readonly clock = inject(ClockService);
  private readonly toast = inject(ToastService);
  private readonly locale = inject(LOCALE_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly filter = signal<ApprovalFilter>('ALL');
  protected readonly confirming = signal<{ id: string; decision: Decision } | null>(null);
  protected readonly processingId = signal<string | null>(null);

  protected readonly filterOptions: readonly { value: ApprovalFilter; label: string }[] = [
    { value: 'ALL', label: 'Totes' },
    { value: 'APPROVABLE', label: 'Es poden aprovar' },
    { value: 'CONFLICT', label: 'Amb conflicte' },
  ];

  /** Pending requests, soonest first. Recalculated when bookings or the simulated date change. */
  private readonly items = toSignal(
    combineLatest([this.bookingService.bookings$, this.clock.changes$]).pipe(
      map(([bookings]) => this.toItems(bookings)),
    ),
    { initialValue: [] },
  );

  protected readonly counts = computed(() => {
    const items = this.items();
    const conflicts = items.filter((item) => item.conflict).length;
    return { ALL: items.length, APPROVABLE: items.length - conflicts, CONFLICT: conflicts };
  });

  protected readonly visibleItems = computed(() => {
    const filter = this.filter();
    return this.items().filter(
      (item) =>
        filter === 'ALL' || (filter === 'CONFLICT' ? !!item.conflict : !item.conflict),
    );
  });

  protected isConfirming(item: ApprovalItem, decision: Decision): boolean {
    const confirming = this.confirming();
    return confirming?.id === item.booking.id && confirming.decision === decision;
  }

  protected decide(item: ApprovalItem, decision: Decision): void {
    const request: Observable<Booking> =
      decision === 'approve'
        ? this.bookingService.approveBooking(item.booking.id)
        : this.bookingService.rejectBooking(item.booking.id);
    this.processingId.set(item.booking.id);

    // BookingService checks the role and re-checks availability before approving.
    request
      .pipe(
        finalize(() => {
          this.processingId.set(null);
          this.confirming.set(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () =>
          this.toast.show(
            decision === 'approve'
              ? `Reserva aprovada: ${item.resource.name} per a ${item.requester}.`
              : `Sol·licitud rebutjada: ${item.resource.name} de ${item.requester}.`,
          ),
        error: (error: Error) => this.toast.show(error.message, 'error'),
      });
  }

  private toItems(bookings: readonly Booking[]): ApprovalItem[] {
    const now = this.clock.now();
    const approved = bookings.filter(consumesCapacity);

    return bookings
      .filter((booking) => booking.status === 'PENDING')
      .sort((a, b) => a.startAt.localeCompare(b.startAt))
      .flatMap((booking) => {
        const resource = this.resourceService.findById(booking.resourceId);
        if (!resource) {
          return [];
        }
        const started = new Date(booking.startAt) <= now;
        const capacityError = validateCapacity(resource, bookings, booking, booking.quantity);
        return {
          booking,
          resource,
          requester: this.userName(booking.userId),
          when: formatBookingTime(booking, this.locale),
          quantity:
            getCapacity(resource) > 1 ? getCapacityUnit(resource, booking.quantity) : null,
          conflict: started
            ? 'La reserva ja ha començat: ja no es pot aprovar.'
            : capacityError,
          overlapping: approved
            .filter((other) => other.resourceId === resource.id && overlaps(other, booking))
            .map((other) => ({
              name: this.userName(other.userId),
              when: formatBookingTime(other, this.locale),
            })),
        };
      });
  }

  private userName(userId: string): string {
    return this.session.users.find((user) => user.id === userId)?.name ?? 'Usuari desconegut';
  }
}
