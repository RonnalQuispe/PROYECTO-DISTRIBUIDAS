'use client';

import React, { useState, useEffect } from 'react';

// Estilos locales de soporte rápido
const pageStyles = {
  container: {
    padding: '2.5rem',
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2.5rem',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '1.5rem',
  },
  titleGradient: {
    background: 'linear-gradient(to right, #38bdf8, #3b82f6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontSize: '2.25rem',
    fontWeight: '800',
  },
  gridStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1.5rem',
    marginBottom: '3rem',
  },
  card: {
    backgroundColor: 'var(--card)',
    borderRadius: 'var(--radius)',
    padding: '1.5rem',
    border: '1px solid var(--border)',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
  },
  cardTitle: {
    color: 'var(--muted-foreground)',
    fontSize: '0.875rem',
    fontWeight: '500',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    marginBottom: '0.5rem',
  },
  cardValue: {
    fontSize: '2rem',
    fontWeight: '700',
    color: 'var(--foreground)',
  },
  gridContent: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    marginBottom: '1.25rem',
    color: 'var(--foreground)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    textAlign: 'left' as const,
  },
  th: {
    padding: '0.75rem 1rem',
    borderBottom: '2px solid var(--border)',
    color: 'var(--muted-foreground)',
    fontWeight: '600',
    fontSize: '0.875rem',
  },
  td: {
    padding: '1rem',
    borderBottom: '1px solid var(--border)',
    fontSize: '0.925rem',
  },
  badge: (estado: string) => {
    let bg = '#334155';
    let text = '#f8fafc';
    if (estado === 'CREADO') { bg = '#1e3a8a'; text = '#93c5fd'; }
    if (estado === 'ASIGNADO') { bg = '#5b21b6'; text = '#c4b5fd'; }
    if (estado === 'EN_CAMINO') { bg = '#854d0e'; text = '#fde047'; }
    if (estado === 'ENTREGADO') { bg = '#065f46'; text = '#6ee7b7'; }
    if (estado === 'CANCELADO') { bg = '#991b1b'; text = '#fca5a5'; }
    return {
      display: 'inline-block',
      padding: '0.25rem 0.6rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '600',
      backgroundColor: bg,
      color: text,
    };
  },
  indicator: {
    height: '8px',
    width: '8px',
    borderRadius: '50%',
    backgroundColor: '#10b981',
    display: 'inline-block',
    marginRight: '0.5rem',
    boxShadow: '0 0 8px #10b981',
  }
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    activeOrders: 12,
    onlineDrivers: 8,
    deliveredToday: 47,
  });

  const [orders, setOrders] = useState([
    { id: 'PED-9081', cliente: 'Carlos Mendoza', repartidor: 'Juan Gómez', estado: 'EN_CAMINO', total: 24.50 },
    { id: 'PED-9082', cliente: 'Lucía Fernández', repartidor: 'Pedro Infante', estado: 'ASIGNADO', total: 18.20 },
    { id: 'PED-9083', cliente: 'Roberto Gómez', repartidor: null, estado: 'CREADO', total: 42.00 },
    { id: 'PED-9084', cliente: 'Sofia Castro', repartidor: 'Juan Gómez', estado: 'ENTREGADO', total: 15.80 },
    { id: 'PED-9085', cliente: 'Marcos Ruiz', repartidor: null, estado: 'CANCELADO', total: 31.00 },
  ]);

  return (
    <div style={pageStyles.container}>
      {/* Cabecera */}
      <header style={pageStyles.header}>
        <div>
          <h1 style={pageStyles.titleGradient}>Smart Delivery</h1>
          <p style={{ color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
            Panel de Administración y Control Operativo
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--card)', padding: '0.6rem 1rem', borderRadius: '20px', border: '1px solid var(--border)' }}>
          <span style={pageStyles.indicator}></span>
          <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Sistemas Online (Render)</span>
        </div>
      </header>

      {/* Grid de Estadísticas */}
      <section style={pageStyles.gridStats}>
        <div style={pageStyles.card}>
          <div style={pageStyles.cardTitle}>Pedidos Activos</div>
          <div style={pageStyles.cardValue}>{stats.activeOrders}</div>
        </div>
        <div style={pageStyles.card}>
          <div style={pageStyles.cardTitle}>Repartidores Conectados</div>
          <div style={pageStyles.cardValue}>{stats.onlineDrivers}</div>
        </div>
        <div style={pageStyles.card}>
          <div style={pageStyles.cardTitle}>Entregados Hoy</div>
          <div style={pageStyles.cardValue}>{stats.deliveredToday}</div>
        </div>
      </section>

      {/* Contenido Principal */}
      <div style={pageStyles.gridContent}>
        {/* Tabla de Pedidos */}
        <section style={pageStyles.card}>
          <h2 style={pageStyles.sectionTitle}>Monitoreo de Pedidos</h2>
          <table style={pageStyles.table}>
            <thead>
              <tr>
                <th style={pageStyles.th}>Pedido ID</th>
                <th style={pageStyles.th}>Cliente</th>
                <th style={pageStyles.th}>Repartidor</th>
                <th style={pageStyles.th}>Estado</th>
                <th style={pageStyles.th}>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td style={{ ...pageStyles.td, fontWeight: 'bold' }}>{order.id}</td>
                  <td style={pageStyles.td}>{order.cliente}</td>
                  <td style={pageStyles.td}>{order.repartidor || 'No asignado'}</td>
                  <td style={pageStyles.td}>
                    <span style={pageStyles.badge(order.estado)}>{order.estado}</span>
                  </td>
                  <td style={pageStyles.td}>${order.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Panel de Repartidores */}
        <section style={pageStyles.card}>
          <h2 style={pageStyles.sectionTitle}>Ubicaciones de Repartidores</h2>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Visualización rápida de estado e índices geoespaciales MongoDB Atlas:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>Juan Gómez</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>Coordenadas: [-77.0282, -12.0431]</div>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>DELIVERING</span>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>Pedro Infante</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>Coordenadas: [-77.0321, -12.0465]</div>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#3b82f6', fontWeight: 'bold' }}>ACTIVE</span>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>Ana López</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>Coordenadas: [-77.0195, -12.0510]</div>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'bold' }}>INACTIVE</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
