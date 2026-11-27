import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ResourceType } from '../../../core/models/resource';
import { Icon, IconName } from '../icon/icon';

const RESOURCE_TYPE_ICONS: Record<ResourceType, IconName> = {
  ROOM: 'users',
  VEHICLE: 'car',
  EQUIPMENT: 'package',
};

/** Representative image of a resource type: a tinted banner with the type pictogram. */
@Component({
  selector: 'app-resource-visual',
  imports: [Icon],
  template: `<app-icon [name]="icon()" [size]="iconSize()" />`,
  styles: `
    /* Flat tint per type with a subtle dotted "blueprint" texture. */
    :host {
      display: grid;
      place-items: center;
      color: var(--visual-color);
      background-color: var(--visual-bg);
      background-image: radial-gradient(var(--visual-dot) 1px, transparent 1px);
      background-size: 14px 14px;
    }

    :host([data-type='ROOM']) {
      --visual-bg: #e4f0ee;
      --visual-dot: rgb(11 107 102 / 0.18);
      --visual-color: #0b6b66;
    }

    :host([data-type='VEHICLE']) {
      --visual-bg: #e5ebf2;
      --visual-dot: rgb(44 82 130 / 0.18);
      --visual-color: #2c5282;
    }

    :host([data-type='EQUIPMENT']) {
      --visual-bg: #f3ecdf;
      --visual-dot: rgb(140 90 20 / 0.18);
      --visual-color: #8c5a14;
    }

    @media (prefers-color-scheme: dark) {
      :host([data-type='ROOM']) {
        --visual-bg: #14302d;
        --visual-dot: rgb(79 184 173 / 0.18);
        --visual-color: #6dc8be;
      }

      :host([data-type='VEHICLE']) {
        --visual-bg: #172434;
        --visual-dot: rgb(120 160 210 / 0.18);
        --visual-color: #8fb4e0;
      }

      :host([data-type='EQUIPMENT']) {
        --visual-bg: #2d2416;
        --visual-dot: rgb(220 170 90 / 0.18);
        --visual-color: #e0b36a;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-type]': 'type()',
    role: 'img',
    '[attr.aria-hidden]': 'true',
  },
})
export class ResourceVisual {
  readonly type = input.required<ResourceType>();
  readonly iconSize = input(32);

  protected readonly icon = computed(() => RESOURCE_TYPE_ICONS[this.type()]);
}
