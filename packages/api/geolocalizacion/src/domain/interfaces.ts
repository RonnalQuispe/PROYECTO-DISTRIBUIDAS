import { DriverLocation, DriverStatus } from '@sistema-delivery/types';

// ============================================================================
// PRINCIPIO SOLID: Interface Segregation Principle (I)
// Definimos una interfaz precisa para las operaciones de Geolocalización,
// evitando acoplar las capas superiores con detalles específicos de Mongoose.
// ============================================================================

export interface ILocationRepository {
  updateLocation(
    driverId: string,
    longitude: number,
    latitude: number,
    status?: DriverStatus
  ): Promise<DriverLocation>;

  findNearby(
    longitude: number,
    latitude: number,
    maxDistanceMeters: number,
    limit?: number
  ): Promise<DriverLocation[]>;

  findByDriverId(driverId: string): Promise<DriverLocation | null>;
}
