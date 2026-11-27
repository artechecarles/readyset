import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ResourceType } from '../../core/models/resource';
import { ResourceService } from '../../core/services/resource.service';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Icon } from '../../shared/ui/icon/icon';
import { normalizeText } from '../../shared/utils/text';
import { ResourceCard } from './resource-card/resource-card';
import { RESOURCE_TYPE_FILTER_LABELS } from './resource-display';
import { ResourceDrawer } from './resource-drawer/resource-drawer';

type TypeFilter = 'ALL' | ResourceType;

@Component({
  selector: 'app-resources-page',
  imports: [EmptyState, Icon, ResourceCard, ResourceDrawer],
  templateUrl: './resources-page.html',
  styleUrl: './resources-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourcesPage {
  private readonly resourceService = inject(ResourceService);

  /** `undefined` while the mock backend is "loading". */
  protected readonly resources = toSignal(this.resourceService.getResources());

  protected readonly search = signal('');
  protected readonly typeFilter = signal<TypeFilter>('ALL');
  protected readonly selectedId = signal<string | null>(null);

  protected readonly filterOptions: readonly { value: TypeFilter; label: string }[] = [
    { value: 'ALL', label: 'Tots' },
    { value: 'ROOM', label: RESOURCE_TYPE_FILTER_LABELS.ROOM },
    { value: 'VEHICLE', label: RESOURCE_TYPE_FILTER_LABELS.VEHICLE },
    { value: 'EQUIPMENT', label: RESOURCE_TYPE_FILTER_LABELS.EQUIPMENT },
  ];

  protected readonly counts = computed(() => {
    const resources = this.resources() ?? [];
    const countOf = (type: TypeFilter) =>
      type === 'ALL' ? resources.length : resources.filter((r) => r.type === type).length;
    return Object.fromEntries(
      this.filterOptions.map((option) => [option.value, countOf(option.value)]),
    ) as Record<TypeFilter, number>;
  });

  protected readonly filteredResources = computed(() => {
    const term = normalizeText(this.search());
    const type = this.typeFilter();
    return (this.resources() ?? []).filter(
      (resource) =>
        (type === 'ALL' || resource.type === type) && normalizeText(resource.name).includes(term),
    );
  });

  protected readonly selectedResource = computed(
    () => this.resources()?.find((resource) => resource.id === this.selectedId()) ?? null,
  );

  protected clearFilters(): void {
    this.search.set('');
    this.typeFilter.set('ALL');
  }
}
