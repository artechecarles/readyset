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
    /* Flat colour per type, no gradient or texture. */
    :host {
      display: grid;
      place-items: center;
      color: var(--visual-color);
      background-color: var(--visual-bg);
    }

    :host([data-type='ROOM']) {
      --visual-bg: #cfe9e5;
      --visual-color: #0b6b66;
    }

    :host([data-type='VEHICLE']) {
      --visual-bg: #d6e3f5;
      --visual-color: #1e4e8c;
    }

    :host([data-type='EQUIPMENT']) {
      --visual-bg: #f8e5c4;
      --visual-color: #8a4d00;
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
