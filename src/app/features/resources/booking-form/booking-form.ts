import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { filter, finalize, switchMap } from 'rxjs';
import { TimeRange } from '../../../core/models/availability';
import { Booking } from '../../../core/models/booking';
import { Resource } from '../../../core/models/resource';
import { AvailabilityService } from '../../../core/services/availability.service';
import {
  BUSINESS_HOURS,
  getBookingMode,
  getCapacity,
  MAX_NOTES_LENGTH,
  validateInterval,
  validateQuantity,
} from '../../../core/services/booking-rules';
import { BookingService } from '../../../core/services/booking.service';
import { ClockService } from '../../../core/services/clock.service';
import { SessionService } from '../../../core/session/session.service';
import { BookingStatusBadge } from '../../../shared/ui/booking-status-badge/booking-status-badge';
import { Icon } from '../../../shared/ui/icon/icon';
import {
  addDaysToDateInput,
  fromDateInputValue,
  toDateInputValue,
  toTimeInputValue,
} from '../../../shared/utils/date-input';

/** How this booking is made: a time range within a day, or whole days. */
type BookingKind = 'HOURLY' | 'DAILY';

interface BookingFormValue {
  kind: BookingKind;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  quantity: number;
  notes: string;
}

const pad = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

/**
 * Booking form shown inside the resource drawer.
 * It only collects data and shows feedback: the rules are the same pure functions used by
 * BookingService (for instant feedback) and BookingService does the final validation.
 */
@Component({
  selector: 'app-booking-form',
  imports: [ReactiveFormsModule, DatePipe, Icon, BookingStatusBadge],
  templateUrl: './booking-form.html',
  styleUrl: './booking-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingForm implements OnInit {
  readonly resource = input.required<Resource>();
  /** Date selected in the drawer ("2026-11-25"), used as the default date. */
  readonly initialDate = input.required<string>();
  readonly cancelled = output<void>();
  readonly finished = output<void>();

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly bookingService = inject(BookingService);
  private readonly availabilityService = inject(AvailabilityService);
  private readonly clock = inject(ClockService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly session = inject(SessionService);

  protected readonly maxNotesLength = MAX_NOTES_LENGTH;
  protected readonly businessHours = { min: pad(BUSINESS_HOURS.start), max: pad(BUSINESS_HOURS.end) };

  protected readonly form = this.fb.group({
    kind: this.fb.control<BookingKind>('HOURLY'),
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    startTime: ['09:00', Validators.required],
    endTime: ['10:00', Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
    notes: ['', Validators.maxLength(MAX_NOTES_LENGTH)],
  });

  protected readonly capacity = computed(() => getCapacity(this.resource()));
  protected readonly bookingMode = computed(() => getBookingMode(this.resource()));
  protected readonly quantityLabel = computed(() =>
    this.resource().type === 'ROOM' ? 'Nombre d’assistents' : 'Unitats sol·licitades',
  );

  protected readonly submitting = signal(false);
  protected readonly submitAttempted = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly createdBooking = signal<Booking | null>(null);

  /** Free ranges of the chosen day, to help pick a valid time (hourly bookings). */
  protected readonly freeRanges = toSignal(
    this.form.controls.startDate.valueChanges.pipe(
      filter(Boolean),
      switchMap((date) =>
        this.availabilityService.getAvailability(this.resource().id, fromDateInputValue(date)),
      ),
    ),
  );

  ngOnInit(): void {
    this.form.patchValue(this.defaultValues());
    this.form.addValidators((control) => this.validateWithRules(control));
    this.form.updateValueAndValidity();

    // Any change after a failed submit hides the previous server error.
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.serverError.set(null));

    // Switching to whole days: today has already started, so suggest tomorrow.
    this.form.controls.kind.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((kind) => {
        const today = toDateInputValue(this.clock.now());
        if (kind === 'DAILY' && this.form.controls.startDate.value <= today) {
          const tomorrow = addDaysToDateInput(today, 1);
          this.form.patchValue({ startDate: tomorrow, endDate: tomorrow });
        }
      });

    // Keep the end date from being earlier than the start date (multi-day bookings).
    this.form.controls.startDate.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((startDate) => {
        if (startDate && this.form.controls.endDate.value < startDate) {
          this.form.controls.endDate.setValue(startDate);
        }
      });
  }

  protected get kind(): BookingKind {
    return this.form.controls.kind.value;
  }

  /** Error from the shared business rules (dates, past, business hours, quantity). */
  protected get rulesError(): string | null {
    return (this.form.errors?.['rules'] as string | undefined) ?? null;
  }

  protected showError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.submitAttempted());
  }

  protected selectFreeRange(range: TimeRange): void {
    const start = new Date(range.startAt);
    const end = new Date(Math.min(start.getTime() + 60 * 60 * 1000, new Date(range.endAt).getTime()));
    this.form.patchValue({ startTime: toTimeInputValue(start), endTime: toTimeInputValue(end) });
  }

  protected submit(): void {
    this.submitAttempted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.serverError.set(null);

    this.bookingService
      .createBooking({
        resourceId: this.resource().id,
        ...this.toInterval(value),
        quantity: this.capacity() > 1 ? value.quantity : 1,
        notes: value.notes,
      })
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (booking) => this.createdBooking.set(booking),
        error: (error: Error) => this.serverError.set(error.message),
      });
  }

  protected bookAnother(): void {
    this.createdBooking.set(null);
    this.submitAttempted.set(false);
    this.form.reset(this.defaultValues());
  }

  // -------------------------------------------------------------------------

  /** Form value → booking interval, following the model convention [startAt, endAt). */
  private toInterval(value: BookingFormValue): { startAt: string; endAt: string } {
    if (value.kind === 'DAILY') {
      return {
        startAt: fromDateInputValue(value.startDate).toISOString(),
        // The end date is the last day included, so the interval ends at 00:00 of the next day.
        endAt: fromDateInputValue(addDaysToDateInput(value.endDate, 1)).toISOString(),
      };
    }
    return {
      startAt: fromDateInputValue(value.startDate, value.startTime).toISOString(),
      endAt: fromDateInputValue(value.startDate, value.endTime).toISOString(),
    };
  }

  private validateWithRules(control: AbstractControl): ValidationErrors | null {
    const value = (control as typeof this.form).getRawValue();
    const datesFilled =
      value.startDate && (value.kind === 'DAILY' ? value.endDate : value.startTime && value.endTime);
    if (!datesFilled) {
      return null; // "required" errors are shown on each field.
    }
    const error =
      validateInterval(this.resource(), this.toInterval(value), this.clock.now()) ??
      (this.capacity() > 1 ? validateQuantity(this.resource(), value.quantity) : null);
    return error ? { rules: error } : null;
  }

  /** Sensible defaults: the drawer date, or the next bookable date/hour if it's already past. */
  private defaultValues(): BookingFormValue {
    const now = this.clock.now();
    const today = toDateInputValue(now);
    const kind: BookingKind = this.bookingMode() === 'DAILY' ? 'DAILY' : 'HOURLY';
    let date = this.initialDate() < today ? today : this.initialDate();
    let startHour = BUSINESS_HOURS.start + 1;

    if (kind === 'DAILY' && date === today) {
      date = addDaysToDateInput(today, 1); // today already started
    }
    if (kind === 'HOURLY' && date === today) {
      const nextHour = now.getHours() + 1;
      if (nextHour < BUSINESS_HOURS.end) {
        startHour = Math.max(nextHour, BUSINESS_HOURS.start);
      } else {
        date = addDaysToDateInput(today, 1);
      }
    }

    return {
      kind,
      startDate: date,
      endDate: date,
      startTime: pad(startHour),
      endTime: pad(startHour + 1),
      quantity: 1,
      notes: '',
    };
  }
}
