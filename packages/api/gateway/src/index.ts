import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { JWTUserPayload } from '@sistema-delivery/types';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'secret-secreto-compartido-12345';

const PEDIDOS_SERVICE_URL = process.env.PEDIDOS_SERVICE_URL || 'http://localhost:3001';
const GEOLOCALIZACION_SERVICE_URL = process.env.GEOLOCALIZACION_SERVICE_URL || 'http://localhost:3002';

// Middleware de Autenticación JWT que se ejecutará en las rutas del Gateway si es necesario,
// o los microservicios pueden validarlo de forma independiente.
// Para este diseño, el Gateway valida el token y añade la cabecera 'X-User-Payload' con los datos parseados
// para facilitar el trabajo a los microservicios downstream.
const gatewayAuthMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No autorizado. Token Bearer requerido.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTUserPayload;
    // Inyectar en las cabeceras para los microservicios downstream
    req.headers['x-user-id'] = decoded.id;
    req.headers['x-user-role'] = decoded.role;
    req.headers['x-user-email'] = decoded.email;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token inválido o expirado.' });
  }
};

// --- RUTA DE PRUEBA: Generador de JWT ---
// Permite obtener tokens JWT firmados para simular Cliente, Repartidor o Admin
app.get('/auth/token', (req, res) => {
  const { id = 'user-123', role = 'cliente', email = 'test@delivery.com' } = req.query;
  
  if (!['cliente', 'repartidor', 'admin'].includes(role as string)) {
    return res.status(400).json({ error: 'Rol inválido. Debe ser: cliente, repartidor o admin.' });
  }

  const payload: JWTUserPayload = {
    id: id as string,
    role: role as 'cliente' | 'repartidor' | 'admin',
    email: email as string
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
  return res.json({ token, payload });
});

// --- PROXY PARA EL SERVICIO DE PEDIDOS ---
app.use(
  '/api/pedidos',
  gatewayAuthMiddleware, // Validación de seguridad centralizada
  createProxyMiddleware({
    target: PEDIDOS_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/pedidos': '', // Remueve el prefijo /api/pedidos al enviar al microservicio
    },
    onProxyReq: (proxyReq, req, res) => {
      // Re-escribir cabeceras con la información del usuario autenticado
      if (req.headers['x-user-id']) {
        proxyReq.setHeader('x-user-id', req.headers['x-user-id'] as string);
        proxyReq.setHeader('x-user-role', req.headers['x-user-role'] as string);
        proxyReq.setHeader('x-user-email', req.headers['x-user-email'] as string);
      }
    }
  })
);

// --- PROXY PARA EL SERVICIO DE GEOLOCALIZACIÓN ---
app.use(
  '/api/geolocalizacion',
  gatewayAuthMiddleware,
  createProxyMiddleware({
    target: GEOLOCALIZACION_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/geolocalizacion': '',
    },
    onProxyReq: (proxyReq, req, res) => {
      if (req.headers['x-user-id']) {
        proxyReq.setHeader('x-user-id', req.headers['x-user-id'] as string);
        proxyReq.setHeader('x-user-role', req.headers['x-user-role'] as string);
        proxyReq.setHeader('x-user-email', req.headers['x-user-email'] as string);
      }
    }
  })
);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', service: 'API Gateway' });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway corriendo en http://localhost:${PORT}`);
  console.log(`🔗 Redirección Pedidos -> ${PEDIDOS_SERVICE_URL}`);
  console.log(`🔗 Redirección Geolocalización -> ${GEOLOCALIZACION_SERVICE_URL}`);
});
