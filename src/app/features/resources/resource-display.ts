import {
  BOOKING_MODE_LABELS,
  FUEL_TYPE_LABELS,
  Resource,
  ResourceType,
  TRANSMISSION_LABELS,
} from '../../core/models/resource';

/**
 * Presentation helpers: how each resource type is described in the UI (Catalan texts).
 * No business logic here — capacity and availability come from the core services.
 */

export interface ResourceDetail {
  readonly label: string;
  readonly value: string;
}

/** Short plural labels for the type filter. */
export const RESOURCE_TYPE_FILTER_LABELS: Record<ResourceType, string> = {
  ROOM: 'Sales',
  VEHICLE: 'Vehicles',
  EQUIPMENT: 'Equipaments',
};

const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

export function getResourceLocation(resource: Resource): string | null {
  return resource.type === 'VEHICLE' ? null : resource.location;
}

/** Word used for capacity amounts: people in rooms, units in equipment. */
export function getCapacityUnit(resource: Resource, count: number): string {
  return resource.type === 'ROOM'
    ? plural(count, 'plaça', 'places')
    : plural(count, 'unitat', 'unitats');
}

/** 2-3 key attributes shown as chips on the resource card. */
export function getResourceHighlights(resource: Resource): string[] {
  switch (resource.type) {
    case 'ROOM':
      return [
        `Fins a ${plural(resource.capacity, 'persona', 'persones')}`,
        resource.sharedCapacity ? 'Aforament compartit' : 'Ús exclusiu',
      ];
    case 'VEHICLE':
      return [
        plural(resource.seats, 'plaça', 'places'),
        FUEL_TYPE_LABELS[resource.fuelType],
        TRANSMISSION_LABELS[resource.transmission],
      ];
    case 'EQUIPMENT':
      return [
        resource.category,
        plural(resource.quantity, 'unitat', 'unitats'),
        BOOKING_MODE_LABELS[resource.bookingMode],
      ];
  }
}

/** Every type-specific attribute, shown in the detail drawer. */
export function getResourceDetails(resource: Resource): ResourceDetail[] {
  switch (resource.type) {
    case 'ROOM':
      return [
        { label: 'Capacitat màxima', value: plural(resource.capacity, 'persona', 'persones') },
        {
          label: 'Aforament',
          value: resource.sharedCapacity
            ? 'Compartit: diverses reserves alhora fins a omplir la capacitat'
            : 'Exclusiu: una sola reserva alhora',
        },
        { label: 'Ubicació', value: resource.location },
        { label: 'Modalitat de reserva', value: 'Per hores' },
      ];
    case 'VEHICLE':
      return [
        { label: 'Marca', value: resource.brand },
        { label: 'Model', value: resource.model },
        { label: 'Matrícula', value: resource.registration },
        { label: 'Places', value: String(resource.seats) },
        { label: 'Combustible', value: FUEL_TYPE_LABELS[resource.fuelType] },
        { label: 'Canvi', value: TRANSMISSION_LABELS[resource.transmission] },
        { label: 'Modalitat de reserva', value: 'Per dies complets' },
      ];
    case 'EQUIPMENT':
      return [
        { label: 'Categoria', value: resource.category },
        { label: 'Unitats totals', value: String(resource.quantity) },
        { label: 'Ubicació', value: resource.location },
        { label: 'Modalitat de reserva', value: BOOKING_MODE_LABELS[resource.bookingMode] },
      ];
  }
}
