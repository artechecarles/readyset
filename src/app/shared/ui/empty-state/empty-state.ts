import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon, IconName } from '../icon/icon';

@Component({
  selector: 'app-empty-state',
  imports: [Icon],
  template: `
    <div class="empty-state__icon">
      <app-icon [name]="icon()" [size]="22" />
    </div>
    <h2 class="empty-state__title">{{ title() }}</h2>
    <p class="empty-state__description">{{ description() }}</p>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-7) var(--space-5);
      text-align: center;
      background: var(--color-surface);
      border: 1px dashed var(--color-border-strong);
      border-radius: var(--radius-lg);
    }

    .empty-state__icon {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      margin-bottom: var(--space-2);
      color: var(--color-accent);
      background: var(--color-accent-soft);
      border-radius: var(--radius-md);
    }

    .empty-state__title {
      font-size: var(--font-size-lg);
      font-weight: 600;
    }

    .empty-state__description {
      max-width: 42ch;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly icon = input<IconName>('inbox');
  readonly title = input.required<string>();
  readonly description = input('');
}
