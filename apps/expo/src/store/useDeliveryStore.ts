import { create } from 'zustand';
import { DriverLocation } from '@sistema-delivery/types';

interface DeliveryState {
  token: string | null;
  repartidoresCercanos: DriverLocation[];
  ubicacionRepartidorAsignado: DriverLocation | null;
  pedidoActivoId: string | null;
  
  // Acciones
  setToken: (token: string | null) => void;
  setRepartidoresCercanos: (repartidores: DriverLocation[]) => void;
  setUbicacionRepartidorAsignado: (ubicacion: DriverLocation | null) => void;
  setPedidoActivoId: (id: string | null) => void;
}

export const useDeliveryStore = create<DeliveryState>((set) => ({
  token: null,
  repartidoresCercanos: [],
  ubicacionRepartidorAsignado: null,
  pedidoActivoId: null,

  setToken: (token) => set({ token }),
  setRepartidoresCercanos: (repartidores) => set({ repartidoresCercanos: repartidores }),
  setUbicacionRepartidorAsignado: (ubicacion) => set({ ubicacionRepartidorAsignado: ubicacion }),
  setPedidoActivoId: (id) => set({ pedidoActivoId: id }),
}));
