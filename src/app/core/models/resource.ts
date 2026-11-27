export type ResourceType = 'ROOM' | 'VEHICLE' | 'EQUIPMENT';

export type CancellationPolicy = 'FLEXIBLE' | 'MODERATE' | 'BLOCKED';

export type FuelType = 'PETROL' | 'DIESEL' | 'HYBRID' | 'ELECTRIC';

export type Transmission = 'MANUAL' | 'AUTOMATIC';

/** How an equipment item can be booked: by time range within a day, by full days, or both. */
export type BookingMode = 'HOURLY' | 'DAILY' | 'BOTH';

interface BaseResource {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly cancellationPolicy: CancellationPolicy;
  readonly isActive: boolean;
}

/** Meeting room. Always booked by hours on a given day. */
export interface RoomResource extends BaseResource {
  readonly type: 'ROOM';
  /** Maximum number of people. */
  readonly capacity: number;
  /** When true, several bookings can overlap as long as the sum of people stays within capacity. */
  readonly sharedCapacity: boolean;
  readonly location: string;
}

/** Vehicle. Always booked by full days. */
export interface VehicleResource extends BaseResource {
  readonly type: 'VEHICLE';
  readonly brand: string;
  readonly model: string;
  readonly seats: number;
  readonly registration: string;
  readonly fuelType: FuelType;
  readonly transmission: Transmission;
}

/** Equipment. Booked by hours and/or full days, depending on `bookingMode`. */
export interface EquipmentResource extends BaseResource {
  readonly type: 'EQUIPMENT';
  readonly category: string;
  /** Total units available; overlapping bookings cannot exceed this amount. */
  readonly quantity: number;
  readonly location: string;
  readonly bookingMode: BookingMode;
}

/** Discriminated union on `type`: narrowing gives access to each type's specific attributes. */
export type Resource = RoomResource | VehicleResource | EquipmentResource;

// ---------------------------------------------------------------------------
// Catalan labels for the UI
// ---------------------------------------------------------------------------

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  ROOM: 'Sala de reunions',
  VEHICLE: 'Vehicle',
  EQUIPMENT: 'Equipament',
};

export const CANCELLATION_POLICY_LABELS: Record<CancellationPolicy, string> = {
  FLEXIBLE: 'Flexible',
  MODERATE: 'Moderada',
  BLOCKED: 'Bloquejada',
};

export const CANCELLATION_POLICY_DESCRIPTIONS: Record<CancellationPolicy, string> = {
  FLEXIBLE: 'Cancel·lació fins a 1 h abans. Es pot transferir mentre la reserva no hagi finalitzat.',
  MODERATE: 'Cancel·lació fins a 24 h abans. Durant les últimes 24 h i fins a l’inici, es pot transferir.',
  BLOCKED: 'No es pot cancel·lar ni transferir.',
};

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  PETROL: 'Gasolina',
  DIESEL: 'Dièsel',
  HYBRID: 'Híbrid',
  ELECTRIC: 'Elèctric',
};

export const TRANSMISSION_LABELS: Record<Transmission, string> = {
  MANUAL: 'Manual',
  AUTOMATIC: 'Automàtic',
};

export const BOOKING_MODE_LABELS: Record<BookingMode, string> = {
  HOURLY: 'Per hores',
  DAILY: 'Per dies',
  BOTH: 'Per hores o per dies',
};
