import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-resources-page',
  imports: [EmptyState],
  template: `
    <app-empty-state
      icon="grid"
      title="Encara no hi ha recursos"
      description="Aquí apareixeran les sales, equips i vehicles disponibles per reservar."
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourcesPage {}
