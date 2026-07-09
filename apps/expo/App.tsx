import 'react-native-gesture-handler';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { useDriverTracking } from './src/hooks/useDriverTracking';
import { useDeliveryStore } from './src/store/useDeliveryStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 5000 },
  },
});

function HomeScreen() {
  const setPedidoActivoId = useDeliveryStore((s) => s.setPedidoActivoId);
  const pedidoActivoId = useDeliveryStore((s) => s.pedidoActivoId);
  const setToken = useDeliveryStore((s) => s.setToken);
  const token = useDeliveryStore((s) => s.token);
  const [trackingDriverId, setTrackingDriverId] = useState<string | null>(null);

  const { ubicacion, isLoading, error, isRefetching } = useDriverTracking({
    driverId: trackingDriverId,
    pollIntervalMs: 5000,
    enabled: !!pedidoActivoId,
  });

  const simularLogin = async () => {
    try {
      const res = await fetch('http://10.0.2.2:8080/auth/token?role=cliente&id=cliente-001');
      const data = await res.json();
      setToken(data.token);
      Alert.alert('✅ Sesión iniciada', 'Token JWT generado correctamente.');
    } catch {
      Alert.alert('⚠️ Sin conexión', 'Asegúrate de tener el servidor corriendo con npm run dev');
    }
  };

  const simularPedido = () => {
    setPedidoActivoId('pedido-demo-001');
    setTrackingDriverId('driver-001');
    Alert.alert('🛵 Pedido activo', 'Rastreando repartidor cada 5 segundos...');
  };

  const cancelarPedido = () => {
    setPedidoActivoId(null);
    setTrackingDriverId(null);
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={s.header}>
        <Text style={s.logo}>🚀 Smart Delivery</Text>
        <Text style={s.subtitle}>Sistema de Delivery Inteligente</Text>
      </View>

      {/* Estado */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Estado del Sistema</Text>
        {[
          'API Gateway → :8080',
          'Pedidos Service → :3001 (PostgreSQL)',
          'Geolocalización → :3002 (MongoDB)',
        ].map((txt) => (
          <View key={txt} style={s.statusRow}>
            <View style={s.dot} />
            <Text style={s.statusText}>{txt}</Text>
          </View>
        ))}
      </View>

      {/* JWT */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Autenticación JWT</Text>
        {token ? (
          <View style={s.tokenBox}>
            <Text style={s.tokenLabel}>✅ Token Activo</Text>
            <Text style={s.tokenValue} numberOfLines={2}>{token.substring(0, 80)}...</Text>
          </View>
        ) : (
          <Text style={s.hint}>Sin sesión activa</Text>
        )}
        <TouchableOpacity style={s.btnPrimary} onPress={simularLogin}>
          <Text style={s.btnText}>{token ? '🔄 Renovar Token' : '🔑 Simular Login'}</Text>
        </TouchableOpacity>
      </View>

      {/* Tracking */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Rastreo en Tiempo Real</Text>
        <Text style={s.hint}>Smart Polling con React Query (5s)</Text>

        {!pedidoActivoId ? (
          <TouchableOpacity style={s.btnPrimary} onPress={simularPedido}>
            <Text style={s.btnText}>📦 Iniciar Pedido de Demo</Text>
          </TouchableOpacity>
        ) : (
          <>
            <View style={s.infoBox}>
              <Text style={s.infoText}>Pedido: {pedidoActivoId}</Text>
              <Text style={s.infoText}>Driver: {trackingDriverId}</Text>
              <Text style={[s.infoText, { color: '#38bdf8' }]}>🔄 Polling cada 5 segundos</Text>
            </View>

            {isLoading && <ActivityIndicator size="large" color="#3b82f6" style={{ margin: 16 }} />}
            {isRefetching && <Text style={s.refetching}>↻ Actualizando ubicación...</Text>}

            {ubicacion && (
              <View style={s.locBox}>
                <Text style={s.locTitle}>📍 Ubicación del Repartidor</Text>
                <Text style={s.locText}>Longitud: {ubicacion.location.coordinates[0]}</Text>
                <Text style={s.locText}>Latitud:  {ubicacion.location.coordinates[1]}</Text>
                <Text style={s.locText}>Estado: {ubicacion.status}</Text>
                <Text style={s.locText}>Actualizado: {new Date(ubicacion.lastUpdated).toLocaleTimeString()}</Text>
              </View>
            )}
            {error && <Text style={s.errorText}>⚠️ {error.message}</Text>}

            <TouchableOpacity style={s.btnDanger} onPress={cancelarPedido}>
              <Text style={s.btnText}>❌ Cancelar Seguimiento</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Arquitectura */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Arquitectura SOLID</Text>
        {[
          ['S', 'Single Responsibility – Un propósito por clase'],
          ['O', 'Open/Closed – Extensible sin modificar'],
          ['L', 'Liskov – Repos intercambiables (mock/real)'],
          ['I', 'Interface Segregation – Interfaces pequeñas'],
          ['D', 'Dependency Injection – Inyección en constructor'],
        ].map(([letter, desc]) => (
          <View key={letter} style={s.solidRow}>
            <View style={s.solidBadge}><Text style={s.solidLetter}>{letter}</Text></View>
            <Text style={s.solidDesc}>{desc}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <HomeScreen />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 16, paddingBottom: 48 },
  header: { alignItems: 'center', paddingVertical: 28, marginBottom: 4 },
  logo: { fontSize: 30, fontWeight: '800', color: '#38bdf8' },
  subtitle: { fontSize: 13, color: '#64748b', marginTop: 4 },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#f1f5f9', marginBottom: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981', marginRight: 8 },
  statusText: { color: '#94a3b8', fontSize: 13 },
  hint: { color: '#64748b', fontSize: 13, marginBottom: 8 },
  tokenBox: { backgroundColor: '#0f172a', borderRadius: 8, padding: 10, marginBottom: 8 },
  tokenLabel: { color: '#10b981', fontSize: 12, fontWeight: '600', marginBottom: 4 },
  tokenValue: { color: '#94a3b8', fontSize: 10 },
  btnPrimary: { backgroundColor: '#3b82f6', borderRadius: 10, padding: 13, alignItems: 'center', marginTop: 6 },
  btnDanger: { backgroundColor: '#7f1d1d', borderRadius: 10, padding: 13, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  infoBox: { backgroundColor: '#0f172a', borderRadius: 8, padding: 12, marginBottom: 8 },
  infoText: { color: '#94a3b8', fontSize: 13, marginBottom: 2 },
  refetching: { color: '#fbbf24', fontSize: 12, textAlign: 'center', marginVertical: 4 },
  locBox: { backgroundColor: '#0c4a6e', borderRadius: 8, padding: 12, marginVertical: 8, borderWidth: 1, borderColor: '#0ea5e9' },
  locTitle: { color: '#38bdf8', fontWeight: '700', fontSize: 14, marginBottom: 6 },
  locText: { color: '#bae6fd', fontSize: 13, marginBottom: 2 },
  errorText: { color: '#fca5a5', fontSize: 13, textAlign: 'center', marginVertical: 6 },
  solidRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  solidBadge: { width: 28, height: 28, borderRadius: 6, backgroundColor: '#1d4ed8', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  solidLetter: { color: '#fff', fontWeight: '800', fontSize: 14 },
  solidDesc: { color: '#94a3b8', fontSize: 13, flex: 1 },
});
