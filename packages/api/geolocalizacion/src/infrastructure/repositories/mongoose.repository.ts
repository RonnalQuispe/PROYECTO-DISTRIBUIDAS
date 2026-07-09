import { ILocationRepository } from '../../domain/interfaces';
import { DriverLocation, DriverStatus } from '@sistema-delivery/types';
import { DriverLocationModel } from '@sistema-delivery/db';

// ============================================================================
// PRINCIPIO SOLID: Liskov Substitution (L)
// MongooseLocationRepository implementa ILocationRepository. Si en el futuro 
// se desea cambiar MongoDB por Redis Geospatial o PostgreSQL PostGIS, basta con
// crear otra clase que implemente ILocationRepository, asegurando que
// todo el flujo de negocio siga funcionando de manera idéntica.
// ============================================================================

export class MongooseLocationRepository implements ILocationRepository {
  async updateLocation(
    driverId: string,
    longitude: number,
    latitude: number,
    status?: DriverStatus
  ): Promise<DriverLocation> {
    const updateData: any = {
      location: {
        type: 'Point',
        coordinates: [longitude, latitude], // [longitud, latitud]
      },
      lastUpdated: new Date(),
    };

    if (status) {
      updateData.status = status;
    }

    const doc = await DriverLocationModel.findOneAndUpdate(
      { driverId },
      { $set: updateData },
      { new: true, upsert: true }
    );

    return this.mapToEntity(doc);
  }

  async findNearby(
    longitude: number,
    latitude: number,
    maxDistanceMeters: number,
    limit: number = 10
  ): Promise<DriverLocation[]> {
    // Consulta geoespacial usando el operador $near y el índice 2dsphere
    const docs = await DriverLocationModel.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: maxDistanceMeters,
        },
      },
      status: 'active', // Solo repartidores activos disponibles
    }).limit(limit);

    return docs.map(this.mapToEntity);
  }

  async findByDriverId(driverId: string): Promise<DriverLocation | null> {
    const doc = await DriverLocationModel.findOne({ driverId });
    if (!doc) return null;
    return this.mapToEntity(doc);
  }

  // Mapeador interno de Mongoose a Entidad de Dominio
  private mapToEntity(doc: any): DriverLocation {
    return {
      driverId: doc.driverId,
      location: {
        type: 'Point',
        coordinates: [doc.location.coordinates[0], doc.location.coordinates[1]],
      },
      status: doc.status as DriverStatus,
      lastUpdated: doc.lastUpdated,
    };
  }
}
