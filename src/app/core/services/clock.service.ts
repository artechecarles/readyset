import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * Source of "now" for every time-dependent rule (past dates, cancellation deadlines...).
 * A simulated date can be set to demonstrate the policies without waiting for real time to pass.
 */
@Injectable({ providedIn: 'root' })
export class ClockService {
  private readonly simulatedNow = new BehaviorSubject<Date | null>(null);

  /** Emits whenever the simulated date changes, so time-dependent views can recalculate. */
  readonly changes$ = this.simulatedNow.asObservable();

  now(): Date {
    return this.simulatedNow.value ?? new Date();
  }

  /** Pass `null` to go back to the real time. */
  setSimulatedNow(date: Date | null): void {
    this.simulatedNow.next(date);
  }
}
