export type EstadoPedido = 'CREADO' | 'ASIGNADO' | 'EN_CAMINO' | 'ENTREGADO' | 'CANCELADO';

export interface Pedido {
  id: string;
  clienteId: string;
  repartidorId: string | null;
  estado: EstadoPedido;
  montoTotal: number;
  direccionEntrega: string;
  latitudDestino: number;
  longitudDestino: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SolicitudIdempotente {
  claveIdempotencia: string;
  responseBody: any;
  statusCode: number;
  createdAt: Date;
}

export type DriverStatus = 'active' | 'inactive' | 'delivering';

export interface DriverLocation {
  driverId: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  status: DriverStatus;
  lastUpdated: Date;
}

export interface JWTUserPayload {
  id: string;
  role: 'cliente' | 'repartidor' | 'admin';
  email: string;
}
