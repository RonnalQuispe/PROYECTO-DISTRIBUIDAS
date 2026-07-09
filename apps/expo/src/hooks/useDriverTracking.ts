import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useDeliveryStore } from '../store/useDeliveryStore';
import { DriverLocation } from '@sistema-delivery/types';

// Configuración de la URL base del API Gateway.
// En producción (Render.com), esta sería la URL del Gateway desplegado.
const GATEWAY_URL = process.env.EXPO_PUBLIC_GATEWAY_URL || 'http://localhost:8080';

interface UseDriverTrackingOptions {
  driverId: string | null;
  pollIntervalMs?: number; // Permite personalizar la frecuencia de polling
  enabled?: boolean;
}

/**
 * Hook Personalizado de React Query para realizar Smart Polling de la geolocalización del repartidor.
 * 
 * Ventajas:
 * 1. Smart Polling: Solo realiza peticiones cuando el repartidor está asignado y el pedido está activo.
 * 2. Sincronización Automática: Guarda los datos en el store global de Zustand al recibir actualizaciones.
 * 3. Cache Integrado: React Query gestiona los estados de carga, error y frescura de los datos.
 */
export function useDriverTracking({ driverId, pollIntervalMs = 5000, enabled = true }: UseDriverTrackingOptions) {
  const token = useDeliveryStore((state) => state.token);
  const setUbicacionRepartidorAsignado = useDeliveryStore((state) => state.setUbicacionRepartidorAsignado);
  const pedidoActivoId = useDeliveryStore((state) => state.pedidoActivoId);

  // Determinar si debemos activar el polling basándonos en las reglas de negocio (Smart Polling)
  const isPollingEnabled = enabled && !!driverId && !!pedidoActivoId && !!token;

  const query = useQuery<DriverLocation, Error>({
    queryKey: ['driverLocation', driverId],
    queryFn: async (): Promise<DriverLocation> => {
      if (!driverId) throw new Error('No driver ID provided');

      const response = await fetch(`${GATEWAY_URL}/api/geolocalizacion/driver/${driverId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Error al obtener la ubicación del repartidor');
      }

      return response.json();
    },
    // Regla de smart polling: solo re-consultar a intervalos si las condiciones se cumplen
    refetchInterval: isPollingEnabled ? pollIntervalMs : false,
    refetchIntervalInBackground: false, // Detener polling si la app está en segundo plano para ahorrar batería/datos
    enabled: !!driverId && !!token, // La query base solo corre si hay driver y sesión activa
    staleTime: 2000 // Considerar los datos viejos después de 2 segundos
  });

  // Sincronizar el resultado de React Query con la caché local de Zustand
  useEffect(() => {
    if (query.data) {
      setUbicacionRepartidorAsignado(query.data);
    }
  }, [query.data, setUbicacionRepartidorAsignado]);

  return {
    ubicacion: query.data || null,
    isLoading: query.isLoading,
    error: query.error,
    isRefetching: query.isRefetching,
    refetch: query.refetch
  };
}
