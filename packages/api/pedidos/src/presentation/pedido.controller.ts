import { Request, Response } from 'express';
import { PedidoService } from '../application/pedido.service';
import { EstadoPedido } from '@sistema-delivery/types';

// ============================================================================
// PRINCIPIO SOLID: Single Responsibility Principle (S)
// Esta clase se encarga exclusivamente de recibir las solicitudes HTTP, 
// delegar la ejecución a la capa de negocio (PedidoService) y retornar 
// la respuesta HTTP con el código de estado apropiado.
// ============================================================================

export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) {}

  async crearPedido(req: Request, res: Response): Promise<void> {
    try {
      const clienteId = req.headers['x-user-id'] as string || 'test-client';
      const { montoTotal, direccionEntrega, latitudDestino, longitudDestino } = req.body;

      if (!montoTotal || !direccionEntrega || latitudDestino === undefined || longitudDestino === undefined) {
        res.status(400).json({ error: 'Faltan parámetros requeridos.' });
        return;
      }

      const pedido = await this.pedidoService.crearPedido(
        clienteId,
        Number(montoTotal),
        direccionEntrega,
        Number(latitudDestino),
        Number(longitudDestino)
      );

      res.status(201).json(pedido);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno del servidor.' });
    }
  }

  async obtenerPedido(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const pedido = await this.pedidoService.obtenerPedidoPorId(id);

      if (!pedido) {
        res.status(404).json({ error: 'Pedido no encontrado.' });
        return;
      }

      res.status(200).json(pedido);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno del servidor.' });
    }
  }

  async listarPedidosCliente(req: Request, res: Response): Promise<void> {
    try {
      const clienteId = req.headers['x-user-id'] as string || req.params.clienteId;
      const pedidos = await this.pedidoService.obtenerPedidosPorCliente(clienteId);
      res.status(200).json(pedidos);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno del servidor.' });
    }
  }

  async asignarRepartidor(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { repartidorId } = req.body;

      if (!repartidorId) {
        res.status(400).json({ error: 'El ID del repartidor es requerido.' });
        return;
      }

      const pedido = await this.pedidoService.asignarRepartidor(id, repartidorId);
      res.status(200).json(pedido);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno del servidor.' });
    }
  }

  async actualizarEstado(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { estado } = req.body;

      if (!estado) {
        res.status(400).json({ error: 'El nuevo estado es requerido.' });
        return;
      }

      const pedido = await this.pedidoService.actualizarEstado(id, estado as EstadoPedido);
      res.status(200).json(pedido);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno del servidor.' });
    }
  }

  async procesarPago(req: Request, res: Response): Promise<void> {
    try {
      const { id: pedidoId } = req.params;
      const { monto, metodoPago } = req.body;
      const claveIdempotencia = req.headers['x-idempotency-key'] as string;

      if (!claveIdempotencia) {
        res.status(400).json({ error: 'La cabecera X-Idempotency-Key es obligatoria para procesar pagos.' });
        return;
      }

      if (!monto || !metodoPago) {
        res.status(400).json({ error: 'Faltan parámetros requeridos para el pago (monto, metodoPago).' });
        return;
      }

      const resultado = await this.pedidoService.procesarPagoConIdempotencia(
        claveIdempotencia,
        pedidoId,
        Number(monto),
        metodoPago
      );

      res.status(200).json(resultado);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error interno del servidor.' });
    }
  }
}
