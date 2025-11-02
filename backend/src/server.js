/**
 * Servidor Express principal
 * Punto de entrada de la aplicación backend
 */

import express from 'express';
import cors from 'cors';
import { config } from './config/config.js';

// Crear aplicación Express
const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// CORS - Permitir peticiones desde el frontend
app.use(cors({
  origin: config.cors.allowedOrigins,
  credentials: true
}));

// Parser de JSON
app.use(express.json());

// Parser de URL encoded
app.use(express.urlencoded({ extended: true }));

// ============================================
// RUTAS
// ============================================

// Ruta de prueba (health check)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv
  });
});

// Ruta de bienvenida
app.get('/', (req, res) => {
  res.json({
    message: 'API de Plataforma RAG',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      courses: '/api/courses',
      documents: '/api/documents',
      chat: '/api/chat'
    }
  });
});

// Importar rutas
import coursesRoutes from './routes/courses.js';
import documentsRoutes from './routes/documents.js';
import chatRoutes from './routes/chat.js';

// Usar rutas
app.use('/api/courses', coursesRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/chat', chatRoutes);

// ============================================
// MANEJO DE ERRORES
// ============================================

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.path
  });
});

// Manejador de errores global
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    ...(config.nodeEnv === 'development' && { stack: err.stack })
  });
});

// ============================================
// INICIAR SERVIDOR
// ============================================

app.listen(config.port, () => {
  console.log('');
  console.log('🚀 ================================');
  console.log(`🚀 Servidor Express corriendo`);
  console.log(`🚀 Puerto: ${config.port}`);
  console.log(`🚀 URL: http://localhost:${config.port}`);
  console.log(`🚀 Entorno: ${config.nodeEnv}`);
  console.log('🚀 ================================');
  console.log('');
  console.log('📝 Endpoints disponibles:');
  console.log(`   - GET  http://localhost:${config.port}/`);
  console.log(`   - GET  http://localhost:${config.port}/api/health`);
  console.log('');
});

export default app;
