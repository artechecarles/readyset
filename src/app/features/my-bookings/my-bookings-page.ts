import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-my-bookings-page',
  imports: [EmptyState],
  template: `
    <app-empty-state
      icon="calendar-check"
      title="No tens cap reserva"
      description="Quan reservis un recurs, el podràs consultar i gestionar des d’aquí."
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyBookingsPage {}
