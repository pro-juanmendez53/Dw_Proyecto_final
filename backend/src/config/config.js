/**
 * Configuración centralizada de variables de entorno
 * Valida que todas las variables necesarias estén definidas
 */

import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

// Lista de variables requeridas
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  // 'GOOGLE_AI_API_KEY' // Temporalmente comentado para pruebas
];

// Validar que existan las variables críticas
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ ERROR: Variable de entorno ${envVar} no está definida`);
    console.error(`💡 Revisa tu archivo .env en la carpeta backend`);
    process.exit(1);
  }
}

// Exportar configuración
export const config = {
  // Servidor
  port: parseInt(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Supabase
  supabase: {
    url: process.env.SUPABASE_URL,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  },
  
  // Google AI (Gemini)
  googleAI: {
    apiKey: process.env.GOOGLE_AI_API_KEY,
  },
  
  // Configuración RAG
  rag: {
    chunkSize: parseInt(process.env.CHUNK_SIZE) || 500,
    chunkOverlap: parseInt(process.env.CHUNK_OVERLAP) || 100,
    maxChunksRetrieved: parseInt(process.env.MAX_CHUNKS_RETRIEVED) || 5,
  },
  
  // MCP
  mcp: {
    port: parseInt(process.env.MCP_SERVER_PORT) || 3001,
    enabled: process.env.MCP_ENABLED === 'true',
  },
  
  // CORS
  cors: {
    allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  }
};

console.log('✅ Configuración cargada correctamente');
