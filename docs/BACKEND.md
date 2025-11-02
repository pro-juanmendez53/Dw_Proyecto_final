# ⚙️ Documentación Backend

Backend construido con **Node.js**, **Express**, **Gemini AI** y **Supabase**.

---

## 📁 Estructura

```
backend/
├── src/
│   ├── config/
│   │   └── config.js           # Configuración centralizada
│   ├── controllers/            # Lógica de controladores
│   │   ├── coursesController.js
│   │   ├── documentsController.js
│   │   └── chatController.js
│   ├── routes/                 # Definición de rutas
│   │   ├── courses.js
│   │   ├── documents.js
│   │   └── chat.js
│   ├── services/
│   │   ├── supabase/           # Integración Supabase
│   │   │   └── client.js
│   │   ├── gemini/             # Integración Gemini
│   │   │   ├── client.js
│   │   │   ├── embeddings.js
│   │   │   └── chat.js
│   │   ├── rag/                # Pipeline RAG
│   │   │   ├── pdfProcessor.js
│   │   │   ├── chunker.js
│   │   │   ├── embedder.js
│   │   │   └── retriever.js
│   │   └── mcp/                # MCP Server
│   │       └── mcpServer.js
│   ├── middleware/             # Middleware
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── utils/                  # Utilidades
│   └── server.js               # Punto de entrada
└── uploads/                    # PDFs temporales
```

---

## 🚀 Comandos

```bash
npm run dev      # Desarrollo (con nodemon)
npm start        # Producción
```

---

## 🔑 Variables de Entorno

Archivo: `backend/.env`

```env
PORT=5000
NODE_ENV=development

# Supabase
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key

# Google AI
GOOGLE_AI_API_KEY=tu_google_api_key

# Configuración RAG
CHUNK_SIZE=500
CHUNK_OVERLAP=100
MAX_CHUNKS_RETRIEVED=5

# MCP
MCP_SERVER_PORT=3001
MCP_ENABLED=true

# CORS
ALLOWED_ORIGINS=http://localhost:3000
```

---

## 📡 API Endpoints

### Health Check
```
GET /api/health
```

### Cursos
```
GET    /api/courses           # Listar cursos del usuario
POST   /api/courses           # Crear curso
GET    /api/courses/:id       # Obtener un curso
PUT    /api/courses/:id       # Actualizar curso
DELETE /api/courses/:id       # Eliminar curso
```

### Documentos
```
GET    /api/documents/:courseId      # Listar documentos de un curso
POST   /api/documents/upload         # Subir PDF
DELETE /api/documents/:id            # Eliminar documento
```

### Chat
```
POST   /api/chat                     # Enviar mensaje al chat
```

---

## 🤖 Pipeline RAG

### Flujo Completo

```
1. Usuario sube PDF
   ↓
2. pdfProcessor.js → Extraer texto del PDF
   ↓
3. chunker.js → Dividir texto en chunks de 500 caracteres
   ↓
4. embedder.js → Generar embeddings con Gemini (768D)
   ↓
5. Guardar chunks + embeddings en BD (document_chunks)
   ↓
6. Usuario pregunta
   ↓
7. embedder.js → Generar embedding de la pregunta
   ↓
8. retriever.js → Buscar chunks similares (búsqueda vectorial)
   ↓
9. chat.js → Enviar contexto + pregunta a Gemini
   ↓
10. Retornar respuesta al usuario
```

### Configuración RAG

```javascript
// backend/src/config/config.js
export const config = {
  rag: {
    chunkSize: 500,         // Tamaño de cada chunk
    chunkOverlap: 100,      // Superposición entre chunks
    maxChunksRetrieved: 5,  // Chunks máximos para contexto
  }
};
```

---

## 🔐 Autenticación

El backend valida tokens de Supabase en cada request:

```javascript
// backend/src/middleware/auth.js
export async function authenticateUser(req, res, next) {
  const token = req.headers.authorization?.split('Bearer ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No autenticado' });
  }
  
  // Verificar token con Supabase
  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error || !user) {
    return res.status(401).json({ error: 'Token inválido' });
  }
  
  req.user = user;
  next();
}
```

---

## 🧩 Servicios Principales

### Supabase Client
```javascript
// backend/src/services/supabase/client.js
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey
);
```

### Gemini Client
```javascript
// backend/src/services/gemini/client.js
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(config.googleAI.apiKey);

export const chatModel = genAI.getGenerativeModel({ 
  model: 'gemini-2.0-flash-exp' 
});

export const embeddingModel = genAI.getGenerativeModel({ 
  model: 'text-embedding-004' 
});
```

### Generar Embeddings
```javascript
// backend/src/services/gemini/embeddings.js
export async function generateEmbedding(text) {
  const result = await embeddingModel.embedContent(text);
  return result.embedding.values; // Array de 768 números
}
```

### Búsqueda Vectorial
```javascript
// backend/src/services/rag/retriever.js
export async function searchSimilarChunks({ embedding, userId, limit = 5 }) {
  const { data, error } = await supabase.rpc('buscar_chunks_similares', {
    query_embedding: embedding,
    usuario_id: userId,
    limite: limit
  });
  
  return data;
}
```

---

## 🐛 Debugging

```bash
# Ver logs del servidor
npm run dev

# Probar endpoint con curl
curl http://localhost:5000/api/health

# Probar con datos
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"course_name":"Test","description":"Desc"}'
```

---

## ✅ Checklist de Desarrollo

- [ ] Instalar dependencias (`npm install`)
- [ ] Configurar `.env`
- [ ] Verificar conexión a Supabase
- [ ] Probar API key de Google AI
- [ ] Ejecutar servidor (`npm run dev`)
- [ ] Probar health check

---

**Ver más:** [Frontend](./FRONTEND.md) | [MCP](./MCP.md) | [Documentación General](./README.md)
