import { IPedidoRepository, IIdempotenciaRepository } from '../domain/interfaces';
import { Pedido, EstadoPedido } from '@sistema-delivery/types';

// ============================================================================
// PRINCIPIO SOLID: Single Responsibility Principle (S)
// Esta clase tiene una única responsabilidad: gestionar las reglas de negocio
// relacionadas con los pedidos y los pagos del delivery.
//
// PRINCIPIO SOLID: Dependency Inversion Principle (D)
// El servicio no depende de clases de infraestructura de bajo nivel (como Prisma),
// sino de abstracciones (interfaces IPedidoRepository e IIdempotenciaRepository).
// Estas dependencias se inyectan a través del constructor (Inyección de Dependencias).
// ============================================================================

export class PedidoService {
  constructor(
    private readonly pedidoRepo: IPedidoRepository,
    private readonly idempotenciaRepo: IIdempotenciaRepository
  ) {}

  async crearPedido(
    clienteId: string,
    montoTotal: number,
    direccionEntrega: string,
    latitudDestino: number,
    longitudDestino: number
  ): Promise<Pedido> {
    const nuevoPedido: Omit<Pedido, 'id' | 'createdAt' | 'updatedAt'> = {
      clienteId,
      repartidorId: null,
      estado: 'CREADO',
      montoTotal,
      direccionEntrega,
      latitudDestino,
      longitudDestino,
    };

    return this.pedidoRepo.create(nuevoPedido);
  }

  async obtenerPedidoPorId(id: string): Promise<Pedido | null> {
    return this.pedidoRepo.findById(id);
  }

  async obtenerPedidosPorCliente(clienteId: string): Promise<Pedido[]> {
    return this.pedidoRepo.findByCliente(clienteId);
  }

  async asignarRepartidor(id: string, repartidorId: string): Promise<Pedido> {
    const pedido = await this.pedidoRepo.findById(id);
    if (!pedido) {
      throw new Error('Pedido no encontrado.');
    }
    return this.pedidoRepo.updateRepartidor(id, repartidorId);
  }

  async actualizarEstado(id: string, estado: EstadoPedido): Promise<Pedido> {
    const pedido = await this.pedidoRepo.findById(id);
    if (!pedido) {
      throw new Error('Pedido no encontrado.');
    }
    return this.pedidoRepo.updateEstado(id, estado);
  }

  // ============================================================================
  // LÓGICA DE IDEMPOTENCIA (Procesamiento de Pagos)
  // Evita que una misma petición de pago se procese más de una vez.
  // ============================================================================
  async procesarPagoConIdempotencia(
    claveIdempotencia: string,
    pedidoId: string,
    monto: number,
    metodoPago: string
  ): Promise<{ success: boolean; transactionId: string; message: string; cached: boolean }> {
    
    // 1. Verificar si la clave de idempotencia ya fue procesada
    const solicitudExistente = await this.idempotenciaRepo.buscarSolicitud(claveIdempotencia);
    if (solicitudExistente) {
      console.log(`ℹ️ Clave de idempotencia '${claveIdempotencia}' encontrada. Retornando respuesta en caché.`);
      return {
        ...solicitudExistente.responseBody,
        cached: true,
      };
    }

    // 2. Ejecutar la lógica del "pago" (Simulada)
    console.log(`💳 Procesando nuevo pago para el pedido ${pedidoId} por un monto de $${monto}...`);
    const transactionId = `txn_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
    const success = true; // Simulación de pago exitoso
    const message = 'Pago procesado exitosamente.';

    const respuestaFinal = {
      success,
      transactionId,
      message,
    };

    // 3. Si el pago fue exitoso, actualizamos el estado del pedido
    if (success) {
      await this.pedidoRepo.updateEstado(pedidoId, 'CREADO');
    }

    // 4. Registrar la clave de idempotencia con su respuesta correspondiente
    await this.idempotenciaRepo.registrarSolicitud(claveIdempotencia, respuestaFinal, 200);

    return {
      ...respuestaFinal,
      cached: false,
    };
  }
}
