import { Pedido, EstadoPedido } from '@sistema-delivery/types';

// ============================================================================
// PRINCIPIO SOLID: Interface Segregation Principle (I)
// Creamos interfaces específicas para cada necesidad del dominio. Los servicios
// no dependen de métodos de persistencia que no necesitan.
// ============================================================================

export interface IPedidoRepository {
  create(data: Omit<Pedido, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pedido>;
  findById(id: string): Promise<Pedido | null>;
  updateEstado(id: string, estado: EstadoPedido): Promise<Pedido>;
  updateRepartidor(id: string, repartidorId: string): Promise<Pedido>;
  findByCliente(clienteId: string): Promise<Pedido[]>;
}

export interface IIdempotenciaRepository {
  buscarSolicitud(claveIdempotencia: string): Promise<{ responseBody: any; statusCode: number } | null>;
  registrarSolicitud(claveIdempotencia: string, responseBody: any, statusCode: number): Promise<void>;
}
