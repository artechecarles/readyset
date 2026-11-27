import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, switchMap } from 'rxjs';
import {
  CANCELLATION_POLICY_LABELS,
  RESOURCE_TYPE_LABELS,
  Resource,
} from '../../../core/models/resource';
import { AvailabilityService } from '../../../core/services/availability.service';
import { ClockService } from '../../../core/services/clock.service';
import { Icon } from '../../../shared/ui/icon/icon';
import { getResourceHighlights, getResourceLocation } from '../resource-display';
import { ResourceVisual } from '../../../shared/ui/resource-visual/resource-visual';

interface CardStatus {
  readonly label: string;
  readonly tone: 'success' | 'danger' | 'muted';
}

@Component({
  selector: 'app-resource-card',
  imports: [Icon, ResourceVisual],
  templateUrl: './resource-card.html',
  styleUrl: './resource-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourceCard {
  readonly resource = input.required<Resource>();
  readonly selected = output<Resource>();

  private readonly availabilityService = inject(AvailabilityService);
  private readonly clock = inject(ClockService);

  protected readonly typeLabels = RESOURCE_TYPE_LABELS;
  protected readonly policyLabels = CANCELLATION_POLICY_LABELS;
  protected readonly highlights = computed(() => getResourceHighlights(this.resource()));
  /** Location for rooms and equipment; registration plate for vehicles. */
  protected readonly footerInfo = computed(() => {
    const resource = this.resource();
    return resource.type === 'VEHICLE'
      ? { icon: 'car' as const, text: resource.registration }
      : { icon: 'map-pin' as const, text: getResourceLocation(resource) ?? '' };
  });

  /** Availability for "today" (real or simulated date), calculated by AvailabilityService. */
  private readonly availability = toSignal(
    combineLatest([toObservable(this.resource), this.clock.changes$]).pipe(
      switchMap(([resource]) =>
        this.availabilityService.getAvailability(resource.id, this.clock.now()),
      ),
    ),
  );

  protected readonly status = computed<CardStatus | null>(() => {
    const availability = this.availability();
    if (!this.resource().isActive) {
      return { label: 'Fora de servei', tone: 'muted' };
    }
    if (!availability) {
      return null;
    }
    // Daily resources: is any capacity left today? Hourly: is there any free slot left today?
    const hasRoom =
      availability.bookingMode === 'DAILY'
        ? availability.day.remaining > 0
        : availability.freeRanges.length > 0;
    return hasRoom
      ? { label: 'Disponible avui', tone: 'success' }
      : { label: 'No disponible avui', tone: 'danger' };
  });
}
