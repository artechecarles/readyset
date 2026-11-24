import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SessionService } from '../../core/session/session.service';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-approvals-page',
  imports: [EmptyState],
  template: `
    @if (session.isManager()) {
      <app-empty-state
        icon="check-circle"
        title="No hi ha sol·licituds pendents"
        description="Les reserves que requereixin la teva aprovació es mostraran aquí."
      />
    } @else {
      <app-empty-state
        icon="check-circle"
        title="Accés restringit"
        description="Només els responsables poden aprovar reserves. Canvia a «Responsable» des de la capçalera."
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovalsPage {
  protected readonly session = inject(SessionService);
}
