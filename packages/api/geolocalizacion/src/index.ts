import express from 'express';
import dotenv from 'dotenv';
import { connectMongoDB } from '@sistema-delivery/db';
import { MongooseLocationRepository } from './infrastructure/repositories/mongoose.repository';
import { GeolocalizacionService } from './application/geolocalizacion.service';
import { GeolocalizacionController } from './presentation/geolocalizacion.controller';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3002;

// Conectar a la base de datos MongoDB Atlas antes de iniciar
connectMongoDB()
  .then(() => {
    // ============================================================================
    // PRINCIPIO SOLID: Dependency Inversion (D) & Dependency Injection
    // Ensamblamos las clases inyectando el repositorio en el servicio
    // y el servicio en el controlador.
    // ============================================================================
    const locationRepository = new MongooseLocationRepository();
    const geoService = new GeolocalizacionService(locationRepository);
    const geoController = new GeolocalizacionController(geoService);

    // --- Rutas del Servicio ---
    app.post('/update', (req, res) => geoController.actualizarUbicacion(req, res));
    app.get('/nearby', (req, res) => geoController.buscarRepartidoresCercanos(req, res));
    app.get('/driver/:driverId', (req, res) => geoController.obtenerUbicacionRepartidor(req, res));

    // Health Check
    app.get('/health', (req, res) => {
      res.status(200).json({ status: 'OK', service: 'Geolocalizacion Service (MongoDB)' });
    });

    app.listen(PORT, () => {
      console.log(`🚀 Servicio de Geolocalización corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Fallo crítico al iniciar el servicio debido a la conexión de base de datos:', err);
    process.exit(1);
  });
