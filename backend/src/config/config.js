/**
 * Configuración centralizada de variables de entorno
 * Valida que todas las variables necesarias estén definidas
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno desde la raíz del backend
const envPath = path.resolve(__dirname, '../../.env');
console.log('📁 Buscando .env en:', envPath);
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('❌ Error al cargar .env:', result.error);
} else {
  console.log('✅ Archivo .env cargado correctamente');
}

// DEBUG: Mostrar qué variables se cargaron
console.log('🔍 DEBUG - Variables cargadas:');
console.log('Todas las variables del .env:');
console.log('PORT:', process.env.PORT);
console.log('SUPABASE_URL:', process.env.SUPABASE_URL?.substring(0, 30));
console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'DEFINIDA' : 'NO DEFINIDA');
console.log('GOOGLE_AI_API_KEY:', process.env.GOOGLE_AI_API_KEY);
console.log('Primeros 10 chars:', process.env.GOOGLE_AI_API_KEY?.substring(0, 10));
console.log('\n🔍 Contenido parseado por dotenv:');
console.log(result.parsed);

// Lista de variables requeridas
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'GOOGLE_AI_API_KEY'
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
