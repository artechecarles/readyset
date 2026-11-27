import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Icon } from '../../../shared/ui/icon/icon';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { fromDateTimeInputValue, toDateTimeInputValue } from '../../../shared/utils/date-input';
import { BookingService } from '../../services/booking.service';
import { ClockService } from '../../services/clock.service';

const HOUR_MS = 60 * 60 * 1000;

/**
 * Demo tools for the live presentation (not part of a real product):
 * - Simulated date/time: every time-based rule reads "now" from ClockService.
 * - Restore the initial demo bookings.
 */
@Component({
  selector: 'app-demo-controls',
  imports: [DatePipe, Icon],
  templateUrl: './demo-controls.html',
  styleUrl: './demo-controls.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'closeOnOutsideClick($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
})
export class DemoControls {
  private readonly clock = inject(ClockService);
  private readonly bookingService = inject(BookingService);
  private readonly toast = inject(ToastService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly open = signal(false);
  protected readonly confirmingReset = signal(false);

  /** `null` while using the real time. */
  protected readonly simulatedNow = toSignal(this.clock.changes$, { initialValue: null });
  /** Value of the date-time field; refreshed every time the clock changes or the panel opens. */
  protected readonly inputValue = signal('');

  protected toggle(): void {
    this.open.update((open) => !open);
    this.confirmingReset.set(false);
    this.syncInput();
  }

  protected setDateTime(value: string): void {
    if (value) {
      this.clock.setSimulatedNow(fromDateTimeInputValue(value));
      this.syncInput();
    }
  }

  protected shift(hours: number): void {
    this.clock.setSimulatedNow(new Date(this.clock.now().getTime() + hours * HOUR_MS));
    this.syncInput();
  }

  protected useRealTime(): void {
    this.clock.setSimulatedNow(null);
    this.syncInput();
    this.toast.show('S’ha tornat a l’hora real.');
  }

  protected resetData(): void {
    this.bookingService.resetDemoData();
    this.confirmingReset.set(false);
    this.toast.show('Dades de demostració restaurades.');
  }

  private syncInput(): void {
    this.inputValue.set(toDateTimeInputValue(this.clock.now()));
  }

  protected closeOnOutsideClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }
}
