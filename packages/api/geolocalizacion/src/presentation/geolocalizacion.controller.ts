import { Request, Response } from 'express';
import { GeolocalizacionService } from '../application/geolocalizacion.service';
import { DriverStatus } from '@sistema-delivery/types';

// ============================================================================
// PRINCIPIO SOLID: Single Responsibility Principle (S)
// Esta clase maneja exclusivamente el protocolo HTTP, validando parámetros de entrada
// de geolocalización y devolviendo respuestas JSON apropiadas.
// ============================================================================

export class GeolocalizacionController {
  constructor(private readonly geoService: GeolocalizacionService) {}

  async actualizarUbicacion(req: Request, res: Response): Promise<void> {
    try {
      // Obtenemos el driverId del token JWT inyectado por el API Gateway
      const driverId = req.headers['x-user-id'] as string;
      const { longitude, latitude, status } = req.body;

      if (!driverId) {
        res.status(400).json({ error: 'Identificador del repartidor no provisto en cabeceras.' });
        return;
      }

      if (longitude === undefined || latitude === undefined) {
        res.status(400).json({ error: 'Faltan parámetros requeridos (longitude, latitude).' });
        return;
      }

      const location = await this.geoService.actualizarUbicacion(
        driverId,
        Number(longitude),
        Number(latitude),
        status as DriverStatus
      );

      res.status(200).json(location);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno al actualizar la ubicación.' });
    }
  }

  async buscarRepartidoresCercanos(req: Request, res: Response): Promise<void> {
    try {
      const { longitude, latitude, maxDistance, limit } = req.query;

      if (longitude === undefined || latitude === undefined) {
        res.status(400).json({ error: 'Faltan parámetros de consulta requeridos (longitude, latitude).' });
        return;
      }

      const repartidores = await this.geoService.buscarRepartidoresCercanos(
        Number(longitude),
        Number(latitude),
        maxDistance ? Number(maxDistance) : undefined,
        limit ? Number(limit) : undefined
      );

      res.status(200).json(repartidores);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno al buscar repartidores.' });
    }
  }

  async obtenerUbicacionRepartidor(req: Request, res: Response): Promise<void> {
    try {
      const { driverId } = req.params;

      if (!driverId) {
        res.status(400).json({ error: 'El ID del repartidor es requerido.' });
        return;
      }

      const location = await this.geoService.obtenerUbicacionRepartidor(driverId);

      if (!location) {
        res.status(404).json({ error: 'Ubicación no encontrada para el repartidor especificado.' });
        return;
      }

      res.status(200).json(location);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno al obtener ubicación.' });
    }
  }
}
