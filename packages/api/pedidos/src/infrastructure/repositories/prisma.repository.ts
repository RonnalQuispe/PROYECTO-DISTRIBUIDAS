import { IPedidoRepository, IIdempotenciaRepository } from '../../domain/interfaces';
import { Pedido, EstadoPedido } from '@sistema-delivery/types';
import { prisma, Decimal } from '@sistema-delivery/db';

// ============================================================================
// PRINCIPIO SOLID: Liskov Substitution Principle (L)
// Estas clases implementan rigurosamente las interfaces IPedidoRepository e
// IIdempotenciaRepository. El resto de la aplicación puede sustituirlas por
// cualquier otra implementación (como un repositorio mock en memoria para tests)
// sin cambiar el comportamiento del código de negocio.
// ============================================================================

export class PrismaPedidoRepository implements IPedidoRepository {
  async create(data: Omit<Pedido, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pedido> {
    const record = await prisma.pedido.create({
      data: {
        clienteId: data.clienteId,
        repartidorId: data.repartidorId,
        estado: data.estado,
        montoTotal: new Decimal(data.montoTotal),
        direccionEntrega: data.direccionEntrega,
        latitudDestino: data.latitudDestino,
        longitudDestino: data.longitudDestino,
      },
    });

    return this.mapToEntity(record);
  }

  async findById(id: string): Promise<Pedido | null> {
    const record = await prisma.pedido.findUnique({
      where: { id },
    });
    if (!record) return null;
    return this.mapToEntity(record);
  }

  async updateEstado(id: string, estado: EstadoPedido): Promise<Pedido> {
    const record = await prisma.pedido.update({
      where: { id },
      data: { estado },
    });
    return this.mapToEntity(record);
  }

  async updateRepartidor(id: string, repartidorId: string): Promise<Pedido> {
    const record = await prisma.pedido.update({
      where: { id },
      data: { repartidorId, estado: 'ASIGNADO' },
    });
    return this.mapToEntity(record);
  }

  async findByCliente(clienteId: string): Promise<Pedido[]> {
    const records = await prisma.pedido.findMany({
      where: { clienteId },
      orderBy: { createdAt: 'desc' },
    });
    return records.map(this.mapToEntity);
  }

  // Mapeador interno para cumplir con el tipo de retorno definido en @sistema-delivery/types
  private mapToEntity(record: any): Pedido {
    return {
      id: record.id,
      clienteId: record.clienteId,
      repartidorId: record.repartidorId,
      estado: record.estado as EstadoPedido,
      montoTotal: Number(record.montoTotal),
      direccionEntrega: record.direccionEntrega,
      latitudDestino: record.latitudDestino,
      longitudDestino: record.longitudDestino,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}

export class PrismaIdempotenciaRepository implements IIdempotenciaRepository {
  async buscarSolicitud(claveIdempotencia: string): Promise<{ responseBody: any; statusCode: number } | null> {
    const record = await prisma.solicitudIdempotente.findUnique({
      where: { claveIdempotencia },
    });
    if (!record) return null;
    return {
      responseBody: record.responseBody,
      statusCode: record.statusCode,
    };
  }

  async registrarSolicitud(claveIdempotencia: string, responseBody: any, statusCode: number): Promise<void> {
    await prisma.solicitudIdempotente.create({
      data: {
        claveIdempotencia,
        responseBody,
        statusCode,
      },
    });
  }
}
