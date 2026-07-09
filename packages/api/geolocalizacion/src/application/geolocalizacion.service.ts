import { ILocationRepository } from '../domain/interfaces';
import { DriverLocation, DriverStatus } from '@sistema-delivery/types';

// ============================================================================
// PRINCIPIO SOLID: Single Responsibility Principle (S)
// Esta clase tiene la única responsabilidad de orquestar la lógica de negocio 
// relacionada con el tracking y localización de repartidores en tiempo real.
//
// PRINCIPIO SOLID: Dependency Inversion Principle (D)
// GeolocalizacionService depende únicamente de la interfaz ILocationRepository 
// (abstracción), la cual es inyectada por el constructor. No existe acoplamiento
// con Mongoose aquí.
// ============================================================================

export class GeolocalizacionService {
  constructor(private readonly locationRepo: ILocationRepository) {}

  async actualizarUbicacion(
    driverId: string,
    longitude: number,
    latitude: number,
    status?: DriverStatus
  ): Promise<DriverLocation> {
    if (longitude < -180 || longitude > 180) {
      throw new Error('Longitud fuera de rango (-180 a 180).');
    }
    if (latitude < -90 || latitude > 90) {
      throw new Error('Latitud fuera de rango (-90 a 90).');
    }
    return this.locationRepo.updateLocation(driverId, longitude, latitude, status);
  }

  async buscarRepartidoresCercanos(
    longitude: number,
    latitude: number,
    maxDistanceMeters: number = 5000, // 5km por defecto
    limit: number = 5
  ): Promise<DriverLocation[]> {
    return this.locationRepo.findNearby(longitude, latitude, maxDistanceMeters, limit);
  }

  async obtenerUbicacionRepartidor(driverId: string): Promise<DriverLocation | null> {
    return this.locationRepo.findByDriverId(driverId);
  }
}
