import express from 'express';
import dotenv from 'dotenv';
import { PrismaPedidoRepository, PrismaIdempotenciaRepository } from './infrastructure/repositories/prisma.repository';
import { PedidoService } from './application/pedido.service';
import { PedidoController } from './presentation/pedido.controller';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;

// ============================================================================
// PRINCIPIO SOLID: Dependency Inversion (D) & Dependency Injection
// Inicializamos las dependencias concretas de infraestructura y las inyectamos
// de manera ascendente hacia los servicios y controladores.
// ============================================================================
const pedidoRepository = new PrismaPedidoRepository();
const idempotenciaRepository = new PrismaIdempotenciaRepository();

// Inyección de repositorios en el servicio de negocio
const pedidoService = new PedidoService(pedidoRepository, idempotenciaRepository);

// Inyección del servicio en el controlador HTTP
const pedidoController = new PedidoController(pedidoService);

// --- Rutas del Servicio ---
app.post('/', (req, res) => pedidoController.crearPedido(req, res));
app.get('/:id', (req, res) => pedidoController.obtenerPedido(req, res));
app.get('/cliente/:clienteId', (req, res) => pedidoController.listarPedidosCliente(req, res));
app.patch('/:id/repartidor', (req, res) => pedidoController.asignarRepartidor(req, res));
app.patch('/:id/estado', (req, res) => pedidoController.actualizarEstado(req, res));

// Endpoint de Pagos con Idempotencia
app.post('/:id/pago', (req, res) => pedidoController.procesarPago(req, res));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', service: 'Pedidos Service (PostgreSQL)' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servicio de Pedidos corriendo en http://localhost:${PORT}`);
});
