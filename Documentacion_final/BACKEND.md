# 🖥️ Documentación del Backend - Sistema RAG Platform

> **Autor:** Arquitecto de Software & Analista de Sistemas  
> **Fecha:** Noviembre 2025  
> **Versión:** 1.0

---

## 📑 Índice

1. [Introducción](#introducción)
2. [Arquitectura del Backend](#arquitectura-del-backend)
3. [Estructura de Carpetas](#estructura-de-carpetas)
4. [API REST - Endpoints](#api-rest---endpoints)
5. [Servicios Principales](#servicios-principales)
6. [Flujos de Datos Completos](#flujos-de-datos-completos)
7. [Seguridad y Autenticación](#seguridad-y-autenticación)
8. [Procesamiento de Documentos](#procesamiento-de-documentos)
9. [Sistema RAG - Implementación](#sistema-rag---implementación)
10. [Configuración y Variables de Entorno](#configuración-y-variables-de-entorno)
11. [Manejo de Errores](#manejo-de-errores)
12. [Performance y Optimización](#performance-y-optimización)

---

## 🎯 Introducción

### ¿Qué hace el Backend?

El backend es el **cerebro** del sistema. Sus responsabilidades principales son:

1. **Gestionar usuarios:** Registro, login, autenticación
2. **Procesar documentos:** Extraer texto de PDFs, dividir en fragmentos
3. **Generar embeddings:** Convertir texto en vectores usando Google Gemini
4. **Búsqueda inteligente:** Encontrar información relevante en documentos
5. **Chat con IA:** Generar respuestas usando RAG (Retrieval-Augmented Generation)
6. **Servir datos:** Exponer APIs REST para que el frontend consuma

**Analogía simple:** El backend es como el bibliotecario que:
- Recibe y organiza libros (documentos)
- Los lee y hace fichas (chunks + embeddings)
- Cuando le preguntas algo, busca en sus fichas y te responde con información exacta

### Stack Tecnológico

```
┌─────────────────────────────────────────┐
│           BACKEND STACK                  │
├─────────────────────────────────────────┤
│ • Node.js 18+        (Runtime)          │
│ • Express.js         (Framework Web)    │
│ • Supabase JS        (Cliente BD)       │
│ • Google Gemini API  (IA Generativa)    │
│ • pdf-parse          (Extracción PDF)   │
│ • mammoth            (Extracción DOCX)  │
│ • multer             (Upload archivos)  │
│ • jsonwebtoken       (JWT Auth)         │
│ • dotenv             (Variables env)    │
└─────────────────────────────────────────┘
```

---

## 🏗️ Arquitectura del Backend

### Patrón de Arquitectura: **MVC + Servicios**

```
┌─────────────────────────────────────────────────────────┐
│                     ARQUITECTURA                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐                                       │
│  │   CLIENTE    │  (Frontend Next.js)                   │
│  │  (Browser)   │                                       │
│  └──────┬───────┘                                       │
│         │ HTTP/HTTPS                                    │
│         ▼                                               │
│  ┌─────────────────────────────────────────────┐       │
│  │            CAPA DE RUTAS (Routes)           │       │
│  │  • /api/auth/*   • /api/courses/*           │       │
│  │  • /api/documents/*  • /api/chat/*          │       │
│  └────────────────┬────────────────────────────┘       │
│                   │                                     │
│                   ▼                                     │
│  ┌─────────────────────────────────────────────┐       │
│  │         MIDDLEWARE (Intermediarios)         │       │
│  │  • authMiddleware (verificar token)         │       │
│  │  • errorHandler (capturar errores)          │       │
│  │  • multer (procesar archivos)               │       │
│  └────────────────┬────────────────────────────┘       │
│                   │                                     │
│                   ▼                                     │
│  ┌─────────────────────────────────────────────┐       │
│  │      CONTROLADORES (Controllers)            │       │
│  │  • authController (lógica de auth)          │       │
│  │  • coursesController (CRUD cursos)          │       │
│  │  • documentsController (CRUD docs)          │       │
│  │  • chatController (conversaciones)          │       │
│  └────────────────┬────────────────────────────┘       │
│                   │                                     │
│                   ▼                                     │
│  ┌─────────────────────────────────────────────┐       │
│  │           SERVICIOS (Services)              │       │
│  │  • documentService (procesar PDFs)          │       │
│  │  • embeddingService (generar vectores)      │       │
│  │  • searchService (búsqueda vectorial)       │       │
│  │  • chatService (RAG + Gemini)               │       │
│  │  • geminiClient (conexión con API)          │       │
│  └────────────────┬────────────────────────────┘       │
│                   │                                     │
│                   ▼                                     │
│  ┌─────────────────────────────────────────────┐       │
│  │        CAPA DE DATOS (Data Layer)           │       │
│  │  • Supabase Client                          │       │
│  │  • PostgreSQL + pgvector                    │       │
│  └─────────────────────────────────────────────┘       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Flujo de una Petición Típica

**Ejemplo:** Usuario sube un PDF

```
1. Frontend → POST /api/documents (con archivo)
                ↓
2. Router → Identifica ruta /api/documents
                ↓
3. Middleware authMiddleware → Verifica JWT token
                ↓
4. Middleware multer → Guarda archivo temporalmente
                ↓
5. Controller uploadDocument → Valida y coordina
                ↓
6. Service processDocument → Extrae texto del PDF
                ↓
7. Service generateEmbeddings → Llama a Gemini API
                ↓
8. Supabase Client → Guarda en BD (documents + document_chunks)
                ↓
9. Controller → Responde: {success: true, data: {...}}
                ↓
10. Frontend recibe confirmación
```

---

## 📂 Estructura de Carpetas

```
backend/
│
├── src/                          # Código fuente
│   ├── config/                   # Configuración global
│   │   └── config.js            # Variables de entorno, validación
│   │
│   ├── middleware/               # Middlewares de Express
│   │   ├── auth.js              # Verificación de JWT
│   │   ├── errorHandler.js     # Manejo global de errores
│   │   └── upload.js            # Configuración de multer
│   │
│   ├── routes/                   # Definición de rutas
│   │   ├── auth.routes.js       # Rutas de autenticación
│   │   ├── courses.routes.js    # Rutas de cursos
│   │   ├── documents.routes.js  # Rutas de documentos
│   │   └── chat.routes.js       # Rutas de chat
│   │
│   ├── controllers/              # Lógica de negocio por ruta
│   │   ├── authController.js
│   │   ├── coursesController.js
│   │   ├── documentsController.js
│   │   └── chatController.js
│   │
│   ├── services/                 # Servicios reutilizables
│   │   ├── documentService.js   # Procesamiento de archivos
│   │   ├── embeddingService.js  # Generación de vectores
│   │   ├── searchService.js     # Búsqueda vectorial
│   │   ├── chatService.js       # Lógica RAG
│   │   └── gemini/              # Cliente Gemini
│   │       ├── client.js        # Inicialización API
│   │       └── config.js        # Configuración modelos
│   │
│   ├── utils/                    # Utilidades
│   │   ├── supabase.js          # Cliente Supabase
│   │   └── validators.js        # Validaciones comunes
│   │
│   └── server.js                 # Punto de entrada principal
│
├── uploads/                      # Archivos temporales subidos
│   └── .gitkeep
│
├── .env                          # Variables de entorno (NO en git)
├── .env.example                  # Plantilla de variables
├── package.json                  # Dependencias y scripts
└── README.md                     # Instrucciones del proyecto
```

### Responsabilidad de Cada Capa

| Capa | Responsabilidad | Ejemplo |
|------|----------------|---------|
| **Routes** | Definir endpoints y métodos HTTP | `POST /api/documents` |
| **Middleware** | Interceptar peticiones, validar | Verificar que el usuario esté autenticado |
| **Controllers** | Coordinar flujo, validar inputs | Recibir archivo, validar tipo, llamar servicios |
| **Services** | Lógica de negocio reutilizable | Extraer texto de PDF, generar embeddings |
| **Utils** | Funciones auxiliares | Conectar a BD, formatear fechas |

---

## 🛣️ API REST - Endpoints

### Convenciones

- **Base URL:** `http://localhost:5000/api`
- **Formato:** JSON
- **Autenticación:** JWT en header `Authorization: Bearer <token>`
- **Códigos HTTP:**
  - `200`: Éxito
  - `201`: Recurso creado
  - `400`: Error del cliente (validación)
  - `401`: No autenticado
  - `403`: Sin permisos
  - `404`: No encontrado
  - `500`: Error del servidor

---

### 🔐 Autenticación (`/api/auth`)

#### **POST** `/api/auth/register`
Registrar un nuevo usuario.

**Request:**
```json
{
  "email": "estudiante@universidad.edu",
  "password": "Contraseña123!",
  "confirmPassword": "Contraseña123!"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-del-usuario",
      "email": "estudiante@universidad.edu"
    },
    "session": {
      "access_token": "jwt-token-aqui",
      "refresh_token": "refresh-token-aqui"
    }
  }
}
```

---

#### **POST** `/api/auth/login`
Iniciar sesión.

**Request:**
```json
{
  "email": "estudiante@universidad.edu",
  "password": "Contraseña123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-del-usuario",
      "email": "estudiante@universidad.edu"
    },
    "session": {
      "access_token": "jwt-token",
      "expires_at": 1699234567
    }
  }
}
```

---

#### **POST** `/api/auth/logout`
Cerrar sesión.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Sesión cerrada exitosamente"
}
```

---

### 📚 Cursos (`/api/courses`)

#### **GET** `/api/courses`
Listar todos los cursos del usuario autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "curso-uuid-1",
      "course_name": "Cálculo Diferencial",
      "description": "Material del curso de cálculo",
      "created_at": "2025-11-01T10:00:00Z",
      "document_count": 5
    },
    {
      "id": "curso-uuid-2",
      "course_name": "Programación Avanzada",
      "description": null,
      "created_at": "2025-11-02T14:30:00Z",
      "document_count": 3
    }
  ]
}
```

---

#### **POST** `/api/courses`
Crear un nuevo curso.

**Request:**
```json
{
  "course_name": "Machine Learning 2025",
  "description": "Curso de aprendizaje automático"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "nuevo-curso-uuid",
    "course_name": "Machine Learning 2025",
    "description": "Curso de aprendizaje automático",
    "created_at": "2025-11-02T15:00:00Z"
  }
}
```

---

#### **GET** `/api/courses/:id`
Obtener detalles de un curso específico.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "curso-uuid",
    "course_name": "Cálculo Diferencial",
    "description": "Material del curso",
    "created_at": "2025-11-01T10:00:00Z",
    "documents": [
      {
        "id": "doc-uuid-1",
        "file_name": "clase1-limites.pdf",
        "page_count": 12,
        "processing_status": "completed"
      }
    ]
  }
}
```

---

#### **PUT** `/api/courses/:id`
Actualizar un curso.

**Request:**
```json
{
  "course_name": "Cálculo Diferencial e Integral",
  "description": "Material completo del curso"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "curso-uuid",
    "course_name": "Cálculo Diferencial e Integral",
    "description": "Material completo del curso",
    "updated_at": "2025-11-02T16:00:00Z"
  }
}
```

---

#### **DELETE** `/api/courses/:id`
Eliminar un curso (y todos sus documentos).

**Response (200):**
```json
{
  "success": true,
  "message": "Curso eliminado exitosamente"
}
```

---

### 📄 Documentos (`/api/documents`)

#### **POST** `/api/documents`
Subir un nuevo documento.

**Request:**
```
Content-Type: multipart/form-data

file: [archivo PDF/DOCX/TXT]
course_id: "curso-uuid"
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "documento-uuid",
    "file_name": "apuntes-clase5.pdf",
    "course_id": "curso-uuid",
    "file_size": 245760,
    "page_count": 5,
    "processing_status": "processing",
    "created_at": "2025-11-02T16:30:00Z"
  },
  "message": "Documento subido. Procesamiento iniciado en segundo plano."
}
```

**Nota:** El procesamiento (extracción de texto + embeddings) ocurre de forma asíncrona.

---

#### **GET** `/api/documents/:id`
Obtener detalles de un documento.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "documento-uuid",
    "file_name": "apuntes-clase5.pdf",
    "course_id": "curso-uuid",
    "file_size": 245760,
    "page_count": 5,
    "total_characters": 4583,
    "processing_status": "completed",
    "chunk_count": 9,
    "created_at": "2025-11-02T16:30:00Z"
  }
}
```

---

#### **DELETE** `/api/documents/:id`
Eliminar un documento y todos sus chunks.

**Response (200):**
```json
{
  "success": true,
  "message": "Documento eliminado exitosamente"
}
```

---

### 💬 Chat (`/api/chat`)

#### **POST** `/api/chat`
Hacer una pregunta al sistema RAG.

**Request:**
```json
{
  "message": "¿Qué es una derivada?",
  "course_id": "curso-uuid"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "question": "¿Qué es una derivada?",
    "answer": "Según el documento 'Cálculo I', una derivada es la tasa de cambio instantánea de una función en un punto específico. Matemáticamente, representa la pendiente de la recta tangente a la curva en ese punto...",
    "sources": [
      {
        "document_title": "apuntes-calculo.pdf",
        "document_id": "doc-uuid",
        "chunk_preview": "La derivada de una función representa...",
        "similarity": 87
      },
      {
        "document_title": "clase3-derivadas.pdf",
        "document_id": "doc-uuid-2",
        "chunk_preview": "Definición formal: El límite cuando h tiende a 0...",
        "similarity": 79
      }
    ]
  }
}
```

**Campos importantes:**
- `answer`: Respuesta generada por Gemini
- `sources`: Fragmentos de documentos usados como contexto
- `similarity`: Porcentaje de relevancia (0-100)

---

#### **GET** `/api/chat/history/:courseId`
Obtener historial de conversaciones de un curso.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "course": {
      "id": "curso-uuid",
      "course_name": "Cálculo Diferencial"
    },
    "messages": [
      {
        "id": "msg-uuid-1",
        "role": "user",
        "content": "¿Qué es una derivada?",
        "created_at": "2025-11-02T14:30:00Z"
      },
      {
        "id": "msg-uuid-2",
        "role": "assistant",
        "content": "Según el documento...",
        "model_used": "gemini-2.0-flash-exp",
        "created_at": "2025-11-02T14:30:05Z"
      }
    ],
    "count": 2
  }
}
```

---

#### **DELETE** `/api/chat/history`
Borrar todo el historial del usuario autenticado.

**Response (200):**
```json
{
  "success": true,
  "message": "Historial borrado exitosamente"
}
```

---

## ⚙️ Servicios Principales

### 1. Document Service (`documentService.js`)

**Responsabilidad:** Procesar archivos subidos (PDF, DOCX, TXT) y extraer su contenido textual.

#### Funciones Principales

**`extractTextFromFile(filePath, mimeType)`**

Extrae texto de un archivo según su tipo.

**Entrada:**
- `filePath`: Ruta del archivo en el servidor
- `mimeType`: Tipo MIME (`application/pdf`, `text/plain`, etc.)

**Salida:**
```javascript
{
  text: "Contenido completo del documento...",
  pageCount: 12,  // Solo para PDFs
  metadata: {...}
}
```

**Implementación:**

```javascript
async function extractTextFromFile(filePath, mimeType) {
  switch (mimeType) {
    case 'application/pdf':
      const pdfData = await fs.readFile(filePath);
      const pdf = await pdfParse(pdfData);
      return {
        text: pdf.text,
        pageCount: pdf.numpages,
        metadata: pdf.info
      };
      
    case 'text/plain':
      const txtContent = await fs.readFile(filePath, 'utf-8');
      return { text: txtContent, pageCount: null };
      
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      const docxBuffer = await fs.readFile(filePath);
      const result = await mammoth.extractRawText({ buffer: docxBuffer });
      return { text: result.value, pageCount: null };
      
    default:
      throw new Error(`Tipo de archivo no soportado: ${mimeType}`);
  }
}
```

---

**`splitIntoChunks(text, chunkSize = 1000, overlap = 100)`**

Divide texto largo en fragmentos manejables.

**Parámetros:**
- `text`: Texto completo del documento
- `chunkSize`: Tamaño máximo de cada chunk (caracteres)
- `overlap`: Superposición entre chunks (para no perder contexto)

**Ejemplo:**

```javascript
const text = "Este es un documento muy largo con muchas páginas..." // 5000 caracteres

const chunks = splitIntoChunks(text, 1000, 100);

// Resultado:
[
  { index: 0, text: "Este es un documento..." }, // 0-1000
  { index: 1, text: "...muy largo con..." },     // 900-1900 (overlap de 100)
  { index: 2, text: "...muchas páginas..." },    // 1800-2800
  ...
]
```

**¿Por qué overlap?**

Sin overlap:
```
Chunk 1: "...la derivada es importante porque"
Chunk 2: "permite calcular la tasa de cambio"
```
❌ Se pierde contexto entre chunks.

Con overlap:
```
Chunk 1: "...la derivada es importante porque permite"
Chunk 2: "importante porque permite calcular la tasa de cambio"
```
✅ Se mantiene contexto entre chunks.

---

### 2. Embedding Service (`embeddingService.js`)

**Responsabilidad:** Convertir texto en vectores usando Google Gemini.

#### Funciones Principales

**`generateEmbedding(text)`**

Genera un embedding (vector) para un texto.

**Entrada:**
```javascript
const text = "¿Qué es una derivada?";
```

**Salida:**
```javascript
[0.0234, -0.1456, 0.5678, ..., 0.2345] // Array de 768 números
```

**Implementación:**

```javascript
async function generateEmbedding(text) {
  try {
    // Llamada a Gemini Embedding API
    const result = await embeddingModel.embedContent(text);
    const embedding = result.embedding.values; // Array de 768 números
    
    return embedding;
  } catch (error) {
    console.error('Error generando embedding:', error);
    throw new Error('No se pudo generar el vector del texto');
  }
}
```

---

**`generateEmbeddingsBatch(chunks)`**

Genera embeddings para múltiples chunks eficientemente.

**Ventaja:** Procesamiento en lote para mejorar performance.

```javascript
async function generateEmbeddingsBatch(chunks) {
  const embeddings = [];
  
  // Procesar en lotes de 10 para no saturar la API
  for (let i = 0; i < chunks.length; i += 10) {
    const batch = chunks.slice(i, i + 10);
    
    const batchPromises = batch.map(chunk => 
      generateEmbedding(chunk.text)
    );
    
    const batchEmbeddings = await Promise.all(batchPromises);
    embeddings.push(...batchEmbeddings);
    
    console.log(`📊 Procesados ${i + batch.length}/${chunks.length} embeddings`);
  }
  
  return embeddings;
}
```

---

### 3. Search Service (`searchService.js`)

**Responsabilidad:** Realizar búsquedas semánticas en la base de datos vectorial.

#### Funciones Principales

**`searchSimilarChunks(query, courseId, limit, threshold, userId)`**

Busca los chunks más similares a una pregunta.

**Parámetros:**
- `query`: Pregunta del usuario (texto)
- `courseId`: ID del curso (opcional, para filtrar)
- `limit`: Número máximo de resultados (default: 5)
- `threshold`: Similitud mínima (default: 0.25)
- `userId`: ID del usuario (para seguridad)

**Proceso:**

```javascript
async function searchSimilarChunks(query, courseId, limit = 5, threshold = 0.25, userId) {
  // 1. Convertir pregunta a vector
  const queryEmbedding = await generateEmbedding(query);
  
  // 2. Buscar en base de datos con función SQL
  const { data, error } = await supabase.rpc('buscar_chunks_similares', {
    query_embedding: queryEmbedding,
    usuario_id: userId,
    limite: limit,
    umbral_similitud: threshold
  });
  
  // 3. Filtrar por curso si se especificó
  let chunks = data || [];
  if (courseId) {
    chunks = chunks.filter(chunk => chunk.course_id === courseId);
  }
  
  // 4. Enriquecer con información del documento
  const enrichedChunks = await enrichChunksWithDocumentInfo(chunks);
  
  return enrichedChunks;
}
```

**Ejemplo de salida:**

```javascript
[
  {
    chunk_id: "chunk-uuid-1",
    chunk_text: "La derivada de una función representa la tasa de cambio...",
    similitud: 0.87,
    document_id: "doc-uuid",
    document_title: "Cálculo I - Capítulo 3.pdf",
    chunk_index: 5
  },
  {
    chunk_id: "chunk-uuid-2",
    chunk_text: "Ejemplo: la derivada de x² es 2x, aplicando la regla...",
    similitud: 0.79,
    document_id: "doc-uuid",
    document_title: "Cálculo I - Capítulo 3.pdf",
    chunk_index: 6
  }
]
```

---

**`buildContextFromChunks(chunks)`**

Construye un texto de contexto para enviar a la IA.

```javascript
function buildContextFromChunks(chunks) {
  if (!chunks || chunks.length === 0) {
    return 'No se encontró información relevante en los documentos.';
  }

  let context = 'Información relevante de los documentos:\n\n';

  chunks.forEach((chunk, index) => {
    const similarity = chunk.similitud || chunk.similarity || 0;
    context += `--- Fragmento ${index + 1} (de "${chunk.document_title || 'documento'}") ---\n`;
    context += `${chunk.chunk_text}\n`;
    context += `(Relevancia: ${(similarity * 100).toFixed(1)}%)\n\n`;
  });

  return context;
}
```

**Resultado:**

```
Información relevante de los documentos:

--- Fragmento 1 (de "Cálculo I - Capítulo 3.pdf") ---
La derivada de una función representa la tasa de cambio...
(Relevancia: 87.0%)

--- Fragmento 2 (de "Cálculo I - Capítulo 3.pdf") ---
Ejemplo: la derivada de x² es 2x, aplicando la regla...
(Relevancia: 79.0%)
```

---

### 4. Chat Service (`chatService.js`)

**Responsabilidad:** Implementar el sistema RAG completo (recuperación + generación).

#### Función Principal

**`generateAIResponse(userQuestion, relevantChunks, conversationHistory)`**

Genera una respuesta usando RAG.

**Proceso:**

```javascript
async function generateAIResponse(userQuestion, relevantChunks, conversationHistory = []) {
  // 1. Construir contexto desde los chunks
  const context = buildContextFromChunks(relevantChunks);
  
  // 2. Verificar si hay contexto relevante
  const hasContext = hasRelevantContext(relevantChunks, 0.25);
  
  // 3. Construir prompt completo
  const prompt = buildRAGPrompt(userQuestion, context, hasContext, conversationHistory);
  
  console.log('🤖 Generando respuesta con Gemini...');
  
  // 4. Llamar a Gemini para generar respuesta
  const result = await chatModel.generateContent(prompt);
  const response = result.response.text();
  
  console.log('✅ Respuesta generada exitosamente');
  
  return response;
}
```

---

**`buildRAGPrompt(question, context, hasContext, history)`**

Construye el prompt completo para Gemini.

```javascript
function buildRAGPrompt(question, context, hasContext, history = []) {
  let prompt = `Eres un asistente educativo inteligente que ayuda a estudiantes a comprender material de estudio.

Tu trabajo es responder preguntas basándote ÚNICAMENTE en la información proporcionada de los documentos del curso.

REGLAS IMPORTANTES:
1. Responde SOLO con información que esté en el contexto proporcionado
2. Si la información no está en el contexto, dilo claramente
3. Sé conciso pero completo en tus explicaciones
4. Usa un lenguaje claro y educativo
5. Si hay múltiples fragmentos relevantes, sintetiza la información
6. Cita las fuentes cuando sea apropiado (ej: "Según el documento X...")

`;

  // Agregar historial de conversación (últimas 3 interacciones)
  if (history && history.length > 0) {
    prompt += `CONVERSACIÓN PREVIA:\n`;
    history.slice(-3).forEach(msg => {
      prompt += `Usuario: ${msg.user_message}\n`;
      prompt += `Asistente: ${msg.ai_response}\n\n`;
    });
  }

  // Agregar contexto de documentos
  if (hasContext) {
    prompt += `CONTEXTO DE LOS DOCUMENTOS:\n${context}\n`;
  } else {
    prompt += `NOTA: No se encontró información específica sobre este tema en los documentos del curso.\n\n`;
  }

  // Agregar pregunta del usuario
  prompt += `PREGUNTA DEL USUARIO:\n${question}\n\n`;
  prompt += `RESPUESTA:`;

  return prompt;
}
```

**Ejemplo de prompt generado:**

```
Eres un asistente educativo inteligente...

REGLAS IMPORTANTES:
1. Responde SOLO con información que esté en el contexto...
...

CONTEXTO DE LOS DOCUMENTOS:
--- Fragmento 1 (de "Cálculo I") ---
La derivada de una función representa la tasa de cambio...
(Relevancia: 87.0%)

PREGUNTA DEL USUARIO:
¿Qué es una derivada?

RESPUESTA:
```

---

## 🔄 Flujos de Datos Completos

### Flujo 1: Subida y Procesamiento de Documento

```
┌────────────────────────────────────────────────────────────┐
│              FLUJO: SUBIR DOCUMENTO                         │
└────────────────────────────────────────────────────────────┘

1. Usuario selecciona archivo PDF en frontend
   ↓
2. Frontend → POST /api/documents
   Content-Type: multipart/form-data
   {file: [archivo], course_id: "curso-uuid"}
   ↓
3. Backend: Middleware multer recibe archivo
   • Valida tipo (PDF/DOCX/TXT)
   • Valida tamaño (< 10MB)
   • Guarda temporalmente en /uploads
   ↓
4. Controller: documentsController.uploadDocument()
   • Valida course_id existe y pertenece al usuario
   • Genera nombre único: documento-timestamp.pdf
   ↓
5. Service: documentService.extractTextFromFile()
   • Lee archivo con pdf-parse
   • Extrae texto completo
   • Cuenta páginas
   Resultado: {text: "...", pageCount: 12}
   ↓
6. Guarda registro en BD: tabla documents
   INSERT INTO documents (user_id, course_id, file_name, 
                          processing_status, page_count)
   VALUES (..., 'processing', 12)
   ↓
7. Responde al usuario inmediatamente:
   {success: true, data: {id, file_name, status: "processing"}}
   ↓
8. PROCESAMIENTO EN SEGUNDO PLANO:
   ↓
   a) Service: documentService.splitIntoChunks()
      Divide texto en 9 fragmentos de ~500 caracteres
      [{index: 0, text: "..."}, {index: 1, text: "..."}, ...]
      ↓
   b) Service: embeddingService.generateEmbeddingsBatch()
      Procesa chunks de 10 en 10:
      Chunk 0 → Gemini API → Vector [0.23, -0.45, ...]
      Chunk 1 → Gemini API → Vector [0.67, 0.12, ...]
      ...
      Chunk 9 → Gemini API → Vector [0.34, -0.78, ...]
      ↓
   c) Guarda en BD: tabla document_chunks
      INSERT INTO document_chunks (document_id, chunk_index, 
                                   chunk_text, embedding)
      VALUES (..., 0, "La derivada...", '[0.23, -0.45, ...]'::vector)
      ... (9 inserts)
      ↓
   d) Actualiza documento: processing_status = 'completed'
      UPDATE documents SET processing_status = 'completed'
      WHERE id = documento_id
      ↓
9. Frontend puede consultar estado con GET /api/documents/:id
   {processing_status: "completed", chunk_count: 9}
```

**Tiempos aproximados:**
- Subida: instantánea
- Extracción de texto: 1-3 segundos
- Generación de embeddings: 5-15 segundos (según cantidad de chunks)
- **Total:** 10-20 segundos para un PDF de 5 páginas

---

### Flujo 2: Consulta RAG (Chat)

```
┌────────────────────────────────────────────────────────────┐
│         FLUJO: PREGUNTA AL SISTEMA RAG                      │
└────────────────────────────────────────────────────────────┘

1. Usuario escribe: "¿Qué es una derivada?"
   ↓
2. Frontend → POST /api/chat
   {message: "¿Qué es una derivada?", course_id: "curso-uuid"}
   ↓
3. Controller: chatController.chat()
   • Valida que course_id pertenece al usuario
   • Extrae userId del JWT
   ↓
4. Service: searchService.searchSimilarChunks()
   
   a) Genera embedding de la pregunta:
      "¿Qué es una derivada?" → Gemini Embedding API
      Resultado: Vector [0.21, -0.43, 0.56, ..., 0.12]
   
   b) Busca en BD con función SQL:
      SELECT chunk_id, chunk_text, document_id,
             (embedding <=> '[0.21, -0.43, ...]'::vector) as similitud
      FROM document_chunks
      WHERE user_id = 'user-uuid'
      ORDER BY similitud DESC
      LIMIT 5
   
   c) Obtiene top 5 chunks más similares:
      [
        {chunk_text: "La derivada es...", similitud: 0.87},
        {chunk_text: "Ejemplo: d/dx(x²)...", similitud: 0.79},
        ...
      ]
   ↓
5. Service: searchService.buildContextFromChunks()
   Construye texto de contexto:
   """
   Información relevante de los documentos:
   
   --- Fragmento 1 (de "Cálculo I") ---
   La derivada de una función representa...
   (Relevancia: 87.0%)
   
   --- Fragmento 2 (de "Cálculo I") ---
   Ejemplo: la derivada de x² es 2x...
   (Relevancia: 79.0%)
   """
   ↓
6. Service: chatService.generateAIResponse()
   
   a) Construye prompt completo con:
      • Instrucciones del sistema
      • Contexto de documentos
      • Historial de conversación (últimas 3)
      • Pregunta del usuario
   
   b) Envía a Gemini Chat API (gemini-2.0-flash-exp):
      chatModel.generateContent(prompt)
   
   c) Gemini procesa y responde:
      "Según los documentos proporcionados, una derivada es
      la tasa de cambio instantánea de una función. Como se
      menciona en el material, matemáticamente representa..."
   ↓
7. Guarda en BD: tabla chat_history (2 registros)
   
   INSERT INTO chat_history (user_id, course_id, role, content)
   VALUES ('user-uuid', 'curso-uuid', 'user', '¿Qué es una derivada?')
   
   INSERT INTO chat_history (user_id, course_id, role, content, model_used)
   VALUES ('user-uuid', 'curso-uuid', 'assistant', 'Según los documentos...', 
           'gemini-2.0-flash-exp')
   ↓
8. Formatea respuesta con fuentes:
   {
     success: true,
     data: {
       question: "¿Qué es una derivada?",
       answer: "Según los documentos proporcionados...",
       sources: [
         {document_title: "Cálculo I", similarity: 87},
         {document_title: "Cálculo I", similarity: 79}
       ]
     }
   }
   ↓
9. Frontend recibe y muestra:
   • Pregunta del usuario (alineada a la derecha)
   • Respuesta de IA (alineada a la izquierda, con badge "AI")
   • Fuentes consultadas (con % de relevancia)
```

**Tiempos aproximados:**
- Embedding de pregunta: ~500ms
- Búsqueda vectorial en BD: ~100ms
- Generación de respuesta con Gemini: ~2-4 segundos
- Guardado en BD: ~50ms
- **Total:** 3-5 segundos por pregunta

---

## 🔒 Seguridad y Autenticación

### Sistema de Autenticación

**Tecnología:** JSON Web Tokens (JWT) gestionados por Supabase Auth.

#### Flujo de Autenticación

```
1. Usuario se registra/loguea
   ↓
2. Supabase Auth valida credenciales
   ↓
3. Genera JWT token (válido por 1 hora)
   Estructura del token:
   {
     sub: "user-uuid",           // ID del usuario
     email: "user@example.com",
     role: "authenticated",
     iat: 1699234567,            // Fecha de emisión
     exp: 1699238167             // Fecha de expiración
   }
   ↓
4. Frontend guarda token en localStorage
   ↓
5. Cada petición incluye token en header:
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ↓
6. Middleware authMiddleware.js valida token:
   • Verifica firma
   • Verifica que no haya expirado
   • Extrae user_id
   • Agrega req.user al objeto request
   ↓
7. Controlador accede a req.user.id para filtrar datos
```

### Middleware de Autenticación

**Archivo:** `src/middleware/auth.js`

```javascript
async function authMiddleware(req, res, next) {
  try {
    // 1. Extraer token del header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No autenticado',
        message: 'Token de autenticación requerido'
      });
    }
    
    const token = authHeader.substring(7); // Remover "Bearer "
    
    // 2. Verificar token con Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Token inválido',
        message: 'El token ha expirado o no es válido'
      });
    }
    
    // 3. Agregar usuario al request
    req.user = user;
    
    // 4. Continuar con la siguiente función
    next();
    
  } catch (error) {
    console.error('Error en authMiddleware:', error);
    return res.status(500).json({
      success: false,
      error: 'Error de autenticación'
    });
  }
}
```

### Row Level Security (RLS)

**Importante:** Aunque el backend valida autenticación, Supabase tiene una capa adicional de seguridad a nivel de base de datos.

**Ventaja:** Incluso si alguien accede directo a la BD, solo puede ver sus propios datos.

Ejemplo de política RLS:

```sql
-- Usuario solo puede ver sus propios documentos
CREATE POLICY "Users can view own documents"
ON documents FOR SELECT
USING (auth.uid() = user_id);
```

### Validaciones de Entrada

**Archivo:** `src/utils/validators.js`

```javascript
// Validar email
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validar tipos de archivo permitidos
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

function isValidFileType(mimeType) {
  return ALLOWED_FILE_TYPES.includes(mimeType);
}

// Validar tamaño de archivo (máximo 10MB)
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB en bytes

function isValidFileSize(size) {
  return size <= MAX_FILE_SIZE;
}
```

### Sanitización de Datos

**Prevención de inyección SQL:** Supabase usa consultas parametrizadas automáticamente.

```javascript
// ❌ VULNERABLE (no usar)
const query = `SELECT * FROM documents WHERE id = '${documentId}'`;

// ✅ SEGURO (Supabase lo hace así)
const { data } = await supabase
  .from('documents')
  .select('*')
  .eq('id', documentId);  // Parámetro seguro
```

---

## 🛠️ Configuración y Variables de Entorno

### Archivo `.env` (NO subir a Git)

```bash
# Puerto del servidor
PORT=5000

# Supabase Configuration
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_KEY=tu-anon-key-aqui

# Google AI (Gemini) Configuration
GOOGLE_AI_API_KEY=tu-api-key-de-gemini-aqui

# Node Environment
NODE_ENV=development  # development | production

# CORS Configuration (URLs permitidas)
ALLOWED_ORIGINS=http://localhost:3000,https://tu-dominio.com
```

### Archivo `.env.example` (plantilla para compartir)

```bash
# Puerto del servidor
PORT=5000

# Supabase Configuration
SUPABASE_URL=tu-supabase-url
SUPABASE_KEY=tu-supabase-anon-key

# Google AI (Gemini) Configuration
GOOGLE_AI_API_KEY=tu-google-ai-api-key

# Node Environment
NODE_ENV=development

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000
```

### Carga y Validación de Variables

**Archivo:** `src/config/config.js`

```javascript
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Configurar __dirname para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar .env desde la raíz del backend
const envPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: envPath });

// Validar variables requeridas
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_KEY',
  'GOOGLE_AI_API_KEY'
];

requiredEnvVars.forEach(varName => {
  if (!process.env[varName]) {
    console.error(`❌ Variable de entorno requerida no encontrada: ${varName}`);
    process.exit(1);
  }
});

console.log('✅ Variables de entorno cargadas correctamente');

// Exportar configuración
export const config = {
  port: process.env.PORT || 5000,
  supabase: {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY
  },
  googleAI: {
    apiKey: process.env.GOOGLE_AI_API_KEY
  },
  nodeEnv: process.env.NODE_ENV || 'development',
  cors: {
    origins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000']
  }
};
```

---

## ⚠️ Manejo de Errores

### Middleware Global de Errores

**Archivo:** `src/middleware/errorHandler.js`

```javascript
function errorHandler(err, req, res, next) {
  console.error('❌ Error:', err);

  // Errores de validación
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Error de validación',
      message: err.message
    });
  }

  // Errores de autenticación
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: 'No autenticado',
      message: 'Token inválido o expirado'
    });
  }

  // Errores de Supabase
  if (err.code === 'PGRST116') {
    return res.status(404).json({
      success: false,
      error: 'Recurso no encontrado',
      message: 'El recurso solicitado no existe'
    });
  }

  // Error genérico del servidor
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Ocurrió un error inesperado'
  });
}

export default errorHandler;
```

### Try-Catch en Controladores

```javascript
async function uploadDocument(req, res) {
  try {
    // Lógica del controlador
    const result = await documentService.processDocument(...);
    
    res.status(201).json({
      success: true,
      data: result
    });
    
  } catch (error) {
    console.error('Error en uploadDocument:', error);
    
    res.status(500).json({
      success: false,
      error: 'Error al subir documento',
      message: error.message
    });
  }
}
```

---

## 🚀 Performance y Optimización

### 1. Procesamiento Asíncrono

**Problema:** Procesar documentos grandes puede tomar 20-30 segundos.

**Solución:** Procesamiento en segundo plano.

```javascript
async function uploadDocument(req, res) {
  // 1. Guardar documento inmediatamente con status 'processing'
  const document = await supabase.from('documents').insert({
    ...documentData,
    processing_status: 'processing'
  });
  
  // 2. Responder al usuario inmediatamente
  res.status(201).json({
    success: true,
    data: document,
    message: 'Documento subido. Procesamiento iniciado.'
  });
  
  // 3. Procesar en segundo plano (no bloquea la respuesta)
  processDocumentInBackground(document.id).catch(err => {
    console.error('Error en procesamiento:', err);
    // Actualizar status a 'failed'
    supabase.from('documents')
      .update({ processing_status: 'failed' })
      .eq('id', document.id);
  });
}
```

### 2. Batch Processing (Lotes)

**Para embeddings:**

```javascript
// ❌ Lento: Procesar uno por uno
for (const chunk of chunks) {
  const embedding = await generateEmbedding(chunk.text); // 500ms cada uno
}
// Total: 9 chunks × 500ms = 4.5 segundos

// ✅ Rápido: Procesar en paralelo (lotes de 10)
const batchSize = 10;
for (let i = 0; i < chunks.length; i += batchSize) {
  const batch = chunks.slice(i, i + batchSize);
  const embeddings = await Promise.all(
    batch.map(chunk => generateEmbedding(chunk.text))
  );
  // Procesa 10 simultáneamente
}
// Total: 9 chunks / 10 × 500ms = ~1 segundo
```

### 3. Índices en Base de Datos

**Ya implementados (ver DATABASE.md):**

```sql
-- Índice vectorial HNSW para búsquedas rápidas
CREATE INDEX idx_chunks_embedding ON document_chunks
USING hnsw (embedding vector_cosine_ops);
```

**Mejora:** Búsquedas de O(n) a O(log n).

### 4. Caché de Embeddings Frecuentes

**Futuro:** Guardar embeddings de preguntas comunes.

```javascript
const embeddingCache = new Map();

async function generateEmbedding(text) {
  // Verificar caché
  if (embeddingCache.has(text)) {
    console.log('📦 Embedding recuperado de caché');
    return embeddingCache.get(text);
  }
  
  // Generar y guardar en caché
  const embedding = await callGeminiAPI(text);
  embeddingCache.set(text, embedding);
  
  return embedding;
}
```

### 5. Límites de Rate Limiting

**Protección contra abuso:**

```javascript
import rateLimit from 'express-rate-limit';

// Limitar a 100 peticiones por 15 minutos por IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Demasiadas peticiones. Por favor intenta más tarde.'
});

app.use('/api/', limiter);
```

---

## 📊 Monitoreo y Logs

### Sistema de Logging

```javascript
// Logs estructurados con emojis para fácil identificación
console.log('📤 Nueva petición:', req.method, req.path);
console.log('✅ Documento procesado exitosamente');
console.log('❌ Error al generar embedding:', error);
console.log('🤖 Generando respuesta con Gemini...');
console.log('📊 Procesados 5/9 embeddings');
```

### Métricas Importantes

**Consultas útiles para monitorear:**

```javascript
// Documentos procesados hoy
SELECT COUNT(*) FROM documents 
WHERE processing_status = 'completed' 
AND created_at > NOW() - INTERVAL '1 day';

// Tiempo promedio de respuesta RAG
SELECT AVG(response_time_ms) FROM metrics WHERE type = 'chat';

// Usuarios activos en la última hora
SELECT COUNT(DISTINCT user_id) FROM chat_history
WHERE created_at > NOW() - INTERVAL '1 hour';
```

---

## 🎓 Glosario Técnico Backend

| Término | Definición |
|---------|------------|
| **Express.js** | Framework web para Node.js |
| **Middleware** | Función que intercepta peticiones HTTP |
| **Controller** | Función que maneja la lógica de una ruta |
| **Service** | Módulo reutilizable con lógica de negocio |
| **JWT** | Token de autenticación (JSON Web Token) |
| **Multer** | Middleware para manejar uploads de archivos |
| **RAG** | Retrieval-Augmented Generation |
| **Embedding** | Vector que representa el significado de un texto |
| **Async/Await** | Patrón para manejar código asíncrono |
| **Try-Catch** | Bloques para capturar errores |

---

## ✅ Checklist de Desarrollo

### Para Desarrolladores

- [ ] Variables de entorno configuradas en `.env`
- [ ] Dependencias instaladas (`npm install`)
- [ ] Servidor inicia correctamente (`npm run dev`)
- [ ] Logs muestran "✅ Cliente Gemini inicializado"
- [ ] Supabase conectado correctamente
- [ ] Endpoints de autenticación funcionando
- [ ] Upload de documentos funcional
- [ ] Procesamiento de PDFs exitoso
- [ ] Chat RAG generando respuestas

### Para Testing

- [ ] Probar registro de usuario
- [ ] Probar login y obtención de token
- [ ] Crear curso y verificar en BD
- [ ] Subir documento y esperar procesamiento
- [ ] Verificar chunks generados en BD
- [ ] Hacer pregunta y recibir respuesta con fuentes
- [ ] Verificar historial de chat persistente

---

## 📚 Próximos Pasos

### Mejoras Planificadas

1. **WebSockets para Procesamiento en Tiempo Real**
   - Notificar al frontend cuando el documento termine de procesarse
   - Mostrar progreso: "Procesando página 3 de 10..."

2. **Streaming de Respuestas**
   - Mostrar respuesta de IA palabra por palabra (como ChatGPT)
   - Mejor experiencia de usuario

3. **Compresión de Respuestas**
   - Activar gzip para reducir tamaño de respuestas JSON

4. **Logs Estructurados**
   - Implementar Winston o Pino para logs en producción
   - Guardar logs en archivos rotados

5. **Health Check Endpoint**
   ```javascript
   GET /api/health
   {
     "status": "ok",
     "database": "connected",
     "gemini": "connected",
     "uptime": 3600
   }
   ```

---

## 📞 Documentación Relacionada

**Ver también:**
- `DATABASE.md` - Arquitectura de base de datos
- `FRONTEND.md` - Documentación del cliente Next.js
- `MCP.md` - Configuración de Supabase MCP

---

**Documento creado por:** Equipo de Arquitectura de Software  
**Última actualización:** Noviembre 2025  
**Versión del sistema:** 1.0  
**Estado:** Producción ✅

---
