import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, defer, delay, map, Observable, of } from 'rxjs';
import { DEMO_BOOKINGS } from '../demo-data/demo-bookings';
import { Booking } from '../models/booking';
import { Resource } from '../models/resource';
import { SessionService } from '../session/session.service';
import {
  hasStarted,
  isReviewable,
  MOCK_LATENCY_MS,
  validateCancellation,
  validateCapacity,
  validateInterval,
  validateNotes,
  validateQuantity,
  validateTransfer,
} from './booking-rules';
import { ClockService } from './clock.service';
import { ResourceService } from './resource.service';
import { StorageService } from './storage.service';

export interface CreateBookingRequest {
  readonly resourceId: string;
  readonly startAt: string;
  readonly endAt: string;
  /** People (shared rooms) or units (equipment). Defaults to 1. */
  readonly quantity?: number;
  readonly notes?: string;
}

const STORAGE_KEY = 'bookings';

/** Stops the current operation; `defer` turns it into an Observable error. */
function fail(message: string): never {
  throw new Error(message);
}

/** Throws if a validation rule returned an error message. */
function ensureValid(error: string | null): void {
  if (error) {
    fail(error);
  }
}

/**
 * Bookings state + use cases, acting as a mock backend:
 * - State lives in a BehaviorSubject, so subscribers get live updates after every change.
 * - Every change is saved to localStorage; demo data is loaded when storage is empty.
 * - Operations are lazy Observables (like HttpClient): validation runs on subscribe and
 *   errors are emitted with a Catalan message ready to show in the UI.
 */
@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly storage = inject(StorageService);
  private readonly session = inject(SessionService);
  private readonly clock = inject(ClockService);
  private readonly resources = inject(ResourceService);

  private readonly bookingsSubject = new BehaviorSubject<readonly Booking[]>(
    this.storage.get<Booking[]>(STORAGE_KEY) ?? DEMO_BOOKINGS,
  );

  readonly bookings$ = this.bookingsSubject.asObservable();

  // -------------------------------------------------------------------------
  // Queries
  // -------------------------------------------------------------------------

  getBookingsByUser(userId: string): Observable<readonly Booking[]> {
    return this.bookings$.pipe(map((bookings) => bookings.filter((b) => b.userId === userId)));
  }

  /** Pending requests a manager can still review (not started yet), soonest first. */
  getReviewableRequests(): Observable<readonly Booking[]> {
    return combineLatest([this.bookings$, this.clock.changes$]).pipe(
      map(([bookings]) =>
        bookings
          .filter((booking) => isReviewable(booking, this.clock.now()))
          .sort((a, b) => a.startAt.localeCompare(b.startAt)),
      ),
    );
  }

  // -------------------------------------------------------------------------
  // Commands
  // -------------------------------------------------------------------------

  /** Employees create PENDING requests; managers book directly (APPROVED). */
  createBooking(request: CreateBookingRequest): Observable<Booking> {
    return this.execute(() => {
      const resource = this.getResource(request.resourceId);
      if (!resource.isActive) {
        fail('Aquest recurs no està disponible actualment.');
      }

      const quantity = request.quantity ?? 1;
      const notes = request.notes?.trim() ?? '';
      ensureValid(validateInterval(resource, request, this.clock.now()));
      ensureValid(validateQuantity(resource, quantity));
      ensureValid(validateNotes(notes));
      ensureValid(validateCapacity(resource, this.bookingsSubject.value, request, quantity));

      const user = this.session.currentUser();
      const booking: Booking = {
        id: crypto.randomUUID(),
        resourceId: resource.id,
        userId: user.id,
        startAt: new Date(request.startAt).toISOString(),
        endAt: new Date(request.endAt).toISOString(),
        quantity,
        status: user.role === 'MANAGER' ? 'APPROVED' : 'PENDING',
        ...(notes && { notes }),
        createdAt: this.clock.now().toISOString(),
      };
      this.save([...this.bookingsSubject.value, booking]);
      return booking;
    });
  }

  /** Re-checks availability against the APPROVED bookings before approving. */
  approveBooking(bookingId: string): Observable<Booking> {
    return this.execute(() => {
      const booking = this.getPendingBookingToReview(bookingId);
      if (hasStarted(booking, this.clock.now())) {
        fail('La reserva ja ha començat i no es pot aprovar.');
      }

      const resource = this.getResource(booking.resourceId);
      const error = validateCapacity(resource, this.bookingsSubject.value, booking, booking.quantity);
      ensureValid(error && `No es pot aprovar: ${error}`);

      return this.update(booking, { status: 'APPROVED' });
    });
  }

  rejectBooking(bookingId: string): Observable<Booking> {
    return this.execute(() => {
      const booking = this.getPendingBookingToReview(bookingId);
      return this.update(booking, { status: 'REJECTED' });
    });
  }

  cancelBooking(bookingId: string): Observable<Booking> {
    return this.execute(() => {
      const booking = this.getOwnBooking(bookingId);
      const resource = this.getResource(booking.resourceId);
      ensureValid(validateCancellation(booking, resource, this.clock.now()));

      return this.update(booking, { status: 'CANCELLED' });
    });
  }

  transferBooking(bookingId: string, targetUserId: string): Observable<Booking> {
    return this.execute(() => {
      const booking = this.getOwnBooking(bookingId);
      const resource = this.getResource(booking.resourceId);
      if (!this.session.users.some((user) => user.id === targetUserId)) {
        fail('L’usuari destinatari no existeix.');
      }
      if (targetUserId === booking.userId) {
        fail('La reserva ja és d’aquest usuari.');
      }
      ensureValid(validateTransfer(booking, resource, this.clock.now()));

      return this.update(booking, { userId: targetUserId });
    });
  }

  /** Restores the initial demo bookings (useful before a live demo). */
  resetDemoData(): void {
    this.storage.remove(STORAGE_KEY);
    this.bookingsSubject.next(DEMO_BOOKINGS);
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  /**
   * Runs the operation lazily when subscribed. If it throws (see `fail`), `defer` emits the
   * error; otherwise the result is emitted after a simulated network latency.
   */
  private execute<T>(operation: () => T): Observable<T> {
    return defer(() => of(operation()).pipe(delay(MOCK_LATENCY_MS)));
  }

  private getResource(resourceId: string): Resource {
    return this.resources.findById(resourceId) ?? fail('El recurs no existeix.');
  }

  private getBooking(bookingId: string): Booking {
    return this.bookingsSubject.value.find((b) => b.id === bookingId) ?? fail('La reserva no existeix.');
  }

  private getOwnBooking(bookingId: string): Booking {
    const booking = this.getBooking(bookingId);
    if (booking.userId !== this.session.currentUser().id) {
      fail('Només pots gestionar les teves pròpies reserves.');
    }
    return booking;
  }

  private getPendingBookingToReview(bookingId: string): Booking {
    if (!this.session.isManager()) {
      fail('Només els responsables poden aprovar o rebutjar reserves.');
    }
    const booking = this.getBooking(bookingId);
    if (booking.status !== 'PENDING') {
      fail('Aquesta reserva ja no està pendent.');
    }
    return booking;
  }

  private update(booking: Booking, changes: Pick<Partial<Booking>, 'status' | 'userId'>): Booking {
    const updated: Booking = { ...booking, ...changes, updatedAt: this.clock.now().toISOString() };
    this.save(this.bookingsSubject.value.map((b) => (b.id === booking.id ? updated : b)));
    return updated;
  }

  private save(bookings: readonly Booking[]): void {
    this.storage.set(STORAGE_KEY, bookings);
    this.bookingsSubject.next(bookings);
  }
}
