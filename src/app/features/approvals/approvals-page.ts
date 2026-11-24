import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-approvals-page',
  imports: [EmptyState],
  template: `
    <app-empty-state
      icon="check-circle"
      title="No hi ha sol·licituds pendents"
      description="Les reserves que requereixin la teva aprovació es mostraran aquí."
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovalsPage {}
