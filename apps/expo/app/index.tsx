import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useDriverTracking } from '../src/hooks/useDriverTracking';
import { useDeliveryStore } from '../src/store/useDeliveryStore';

export default function HomeScreen() {
  const setPedidoActivoId = useDeliveryStore((state) => state.setPedidoActivoId);
  const pedidoActivoId = useDeliveryStore((state) => state.pedidoActivoId);
  const setToken = useDeliveryStore((state) => state.setToken);
  const token = useDeliveryStore((state) => state.token);

  const [trackingDriverId, setTrackingDriverId] = useState<string | null>(null);

  const { ubicacion, isLoading, error, isRefetching } = useDriverTracking({
    driverId: trackingDriverId,
    pollIntervalMs: 5000,
    enabled: !!pedidoActivoId,
  });

  const simularLogin = async () => {
    try {
      const response = await fetch('http://localhost:8080/auth/token?role=cliente&id=cliente-001');
      const data = await response.json();
      setToken(data.token);
      Alert.alert('✅ Sesión Iniciada', 'Token JWT generado correctamente.');
    } catch {
      // En el dispositivo físico, usar la IP local de tu PC en lugar de localhost
      Alert.alert('⚠️ Info', 'Ejecuta en emulador o usa la IP local de tu PC (ej: 192.168.x.x).');
    }
  };

  const simularPedido = () => {
    setPedidoActivoId('pedido-demo-001');
    setTrackingDriverId('driver-001');
    Alert.alert('🛵 Pedido Activado', 'Ahora se rastreará la ubicación del repartidor cada 5 segundos.');
  };

  const cancelarPedido = () => {
    setPedidoActivoId(null);
    setTrackingDriverId(null);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>🚀 Smart Delivery</Text>
        <Text style={styles.subtitle}>Sistema de Delivery Inteligente</Text>
      </View>

      {/* Estado del Sistema */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Estado del Sistema</Text>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: '#10b981' }]} />
          <Text style={styles.statusText}>API Gateway → http://localhost:8080</Text>
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: '#10b981' }]} />
          <Text style={styles.statusText}>Pedidos Service → :3001</Text>
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: '#10b981' }]} />
          <Text style={styles.statusText}>Geolocalización → :3002 (MongoDB Atlas)</Text>
        </View>
      </View>

      {/* Autenticación */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Autenticación JWT</Text>
        {token ? (
          <View style={styles.tokenBox}>
            <Text style={styles.tokenLabel}>✅ Token Activo</Text>
            <Text style={styles.tokenValue} numberOfLines={2}>{token.substring(0, 80)}...</Text>
          </View>
        ) : (
          <Text style={styles.hint}>No has iniciado sesión todavía.</Text>
        )}
        <TouchableOpacity
          style={[styles.button, token ? styles.buttonSecondary : styles.buttonPrimary]}
          onPress={simularLogin}
        >
          <Text style={styles.buttonText}>{token ? '🔄 Renovar Token' : '🔑 Simular Login (JWT)'}</Text>
        </TouchableOpacity>
      </View>

      {/* Tracking del Repartidor */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Rastreo de Repartidor</Text>
        <Text style={styles.label}>Principio: Smart Polling con React Query</Text>

        {!pedidoActivoId ? (
          <TouchableOpacity style={styles.buttonPrimary} onPress={simularPedido}>
            <Text style={styles.buttonText}>📦 Simular Pedido Activo</Text>
          </TouchableOpacity>
        ) : (
          <>
            <View style={styles.trackingInfo}>
              <Text style={styles.trackingLabel}>Pedido ID: {pedidoActivoId}</Text>
              <Text style={styles.trackingLabel}>Driver ID: {trackingDriverId}</Text>
              <Text style={styles.pollingNote}>🔄 Polling cada 5 segundos</Text>
            </View>

            {isLoading && (
              <ActivityIndicator size="large" color="#3b82f6" style={{ marginVertical: 16 }} />
            )}

            {isRefetching && (
              <Text style={styles.refetchingText}>↻ Actualizando ubicación...</Text>
            )}

            {ubicacion && (
              <View style={styles.locationBox}>
                <Text style={styles.locationTitle}>📍 Ubicación del Repartidor</Text>
                <Text style={styles.locationData}>
                  Longitud: {ubicacion.location.coordinates[0]}
                </Text>
                <Text style={styles.locationData}>
                  Latitud: {ubicacion.location.coordinates[1]}
                </Text>
                <Text style={styles.locationData}>Estado: {ubicacion.status}</Text>
                <Text style={styles.locationData}>
                  Actualizado: {new Date(ubicacion.lastUpdated).toLocaleTimeString()}
                </Text>
              </View>
            )}

            {error && (
              <Text style={styles.errorText}>⚠️ {error.message}</Text>
            )}

            <TouchableOpacity style={[styles.button, styles.buttonDanger]} onPress={cancelarPedido}>
              <Text style={styles.buttonText}>❌ Cancelar Seguimiento</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Info de Arquitectura */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Arquitectura del Sistema</Text>
        {[
          { icon: '🏗️', label: 'Monorepo', value: 'TurboRepo + NPM Workspaces' },
          { icon: '🗄️', label: 'Base de Datos', value: 'PostgreSQL (Prisma) + MongoDB (Mongoose)' },
          { icon: '🔐', label: 'Auth', value: 'JWT compartido entre microservicios' },
          { icon: '📡', label: 'Geolocalización', value: 'Índice 2dsphere + $near operator' },
          { icon: '🔄', label: 'Estado', value: 'Zustand (caché local)' },
          { icon: '⚡', label: 'Polling', value: 'React Query Smart Polling' },
        ].map((item) => (
          <View key={item.label} style={styles.infoRow}>
            <Text style={styles.infoIcon}>{item.icon}</Text>
            <View>
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue}>{item.value}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  contentContainer: { padding: 16, paddingBottom: 40 },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 8,
  },
  logo: { fontSize: 32, fontWeight: '800', color: '#38bdf8', letterSpacing: -1 },
  subtitle: { fontSize: 14, color: '#94a3b8', marginTop: 4 },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  statusText: { color: '#94a3b8', fontSize: 13 },
  button: {
    borderRadius: 10,
    padding: 13,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonPrimary: { backgroundColor: '#3b82f6', borderRadius: 10, padding: 13, alignItems: 'center', marginTop: 10 },
  buttonSecondary: { backgroundColor: '#334155' },
  buttonDanger: { backgroundColor: '#7f1d1d', marginTop: 12 },
  buttonText: { color: '#f8fafc', fontWeight: '700', fontSize: 14 },
  hint: { color: '#64748b', fontSize: 13, marginBottom: 4 },
  label: { color: '#64748b', fontSize: 12, marginBottom: 12 },
  tokenBox: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  tokenLabel: { color: '#10b981', fontSize: 12, fontWeight: '600', marginBottom: 4 },
  tokenValue: { color: '#94a3b8', fontSize: 10, fontFamily: 'monospace' },
  trackingInfo: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  trackingLabel: { color: '#94a3b8', fontSize: 13, marginBottom: 2 },
  pollingNote: { color: '#3b82f6', fontSize: 12, fontWeight: '600', marginTop: 6 },
  refetchingText: { color: '#fbbf24', fontSize: 12, textAlign: 'center', marginVertical: 4 },
  locationBox: {
    backgroundColor: '#0c4a6e',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#0ea5e9',
  },
  locationTitle: { color: '#38bdf8', fontWeight: '700', fontSize: 14, marginBottom: 8 },
  locationData: { color: '#bae6fd', fontSize: 13, marginBottom: 3 },
  errorText: { color: '#fca5a5', fontSize: 13, textAlign: 'center', padding: 8 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  infoIcon: { fontSize: 18, marginTop: 1 },
  infoLabel: { color: '#94a3b8', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { color: '#e2e8f0', fontSize: 13, marginTop: 1 },
});
