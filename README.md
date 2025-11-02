# 🎓 RAG Platform - Sistema de Aprendizaje Asistido por IA

> **Plataforma web de aprendizaje inteligente** que permite a los usuarios gestionar cursos, cargar documentos y chatear con una IA sobre el contenido usando **RAG (Retrieval-Augmented Generation)**.

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-blue)](https://www.postgresql.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Platform-green)](https://supabase.com/)
[![Google AI](https://img.shields.io/badge/Google_AI-Gemini-orange)](https://ai.google.dev/)

---

## 📖 Índice

1. [¿Qué es este proyecto?](#-qué-es-este-proyecto)
2. [Base de Datos](#-base-de-datos)
3. [Backend](#-backend)
4. [Frontend](#-frontend)
5. [MCP - Model Context Protocol](#-mcp---model-context-protocol)
6. [Instalación](#-instalación-rápida)
7. [Documentación Completa](#-documentación-completa)

---

## 🎯 ¿Qué es este proyecto?

**RAG Platform** es un sistema completo de aprendizaje asistido por Inteligencia Artificial que permite:

- 📚 **Organizar contenido educativo** en cursos personalizados
- 📄 **Subir documentos PDF** que se procesan automáticamente
- 🤖 **Chatear con una IA** que responde preguntas basándose en tus documentos
- 🔍 **Búsqueda semántica inteligente** usando vectores de embeddings
- 💬 **Historial de conversaciones** que se guarda automáticamente

### ¿Cómo funciona?

Cuando subes un documento PDF, el sistema:

1. Extrae todo el texto del documento
2. Lo divide en fragmentos pequeños (chunks)
3. Convierte cada fragmento en un vector numérico (embedding)
4. Almacena estos vectores en una base de datos especializada

Cuando haces una pregunta:

1. Tu pregunta se convierte en un vector
2. El sistema busca los fragmentos más similares (RAG)
3. La IA lee esos fragmentos y genera una respuesta contextualizada
4. Te muestra la respuesta con las fuentes de donde obtuvo la información

**Resultado:** Una IA que "conoce" el contenido de tus documentos y puede responder preguntas específicas sobre ellos.

---

## 🗄️ Base de Datos

### Stack Tecnológico

```
PostgreSQL + pgvector + Supabase
```

La base de datos utiliza **PostgreSQL con la extensión pgvector**, lo que la convierte en una **base de datos vectorial** capaz de realizar búsquedas de similitud semántica de alta velocidad.

### ¿Por qué es una base de datos vectorial?

Una base de datos tradicional busca coincidencias exactas:
```sql
-- Búsqueda tradicional
SELECT * FROM documentos WHERE texto LIKE '%derivada%'
```

Una base de datos vectorial busca por **significado**:
```sql
-- Búsqueda vectorial (pgvector)
SELECT * FROM chunks 
ORDER BY embedding <-> query_embedding 
LIMIT 5
```

Esto permite encontrar información relevante incluso si no se usan las mismas palabras exactas.

### Diagrama de Entidad-Relación (ER)

```
┌─────────────────┐
│     users       │
│─────────────────│
│ • id (PK)       │─────┐
│ • email         │     │
│ • created_at    │     │
└─────────────────┘     │
                        │
                        │ 1:N
                        │
┌─────────────────┐     │
│    courses      │     │
│─────────────────│     │
│ • id (PK)       │◄────┘
│ • user_id (FK)  │─────┐
│ • course_name   │     │
│ • description   │     │
│ • created_at    │     │
└─────────────────┘     │
                        │ 1:N
                        │
┌─────────────────┐     │
│   documents     │     │
│─────────────────│     │
│ • id (PK)       │◄────┘
│ • course_id(FK) │─────┐
│ • user_id (FK)  │     │
│ • file_name     │     │
│ • file_size     │     │
│ • page_count    │     │
│ • status        │     │
└─────────────────┘     │
                        │ 1:N
                        │
┌──────────────────────┐│
│  document_chunks     ││
│──────────────────────││
│ • id (PK)            │◄┘
│ • document_id (FK)   │
│ • chunk_text         │ ← Texto del fragmento
│ • embedding          │ ← Vector de 768 dimensiones
│ • chunk_index        │
│ • created_at         │
└──────────────────────┘

┌─────────────────┐
│  chat_history   │
│─────────────────│
│ • id (PK)       │
│ • course_id(FK) │
│ • user_id (FK)  │
│ • role          │ ← 'user' | 'assistant'
│ • content       │ ← Mensaje
│ • created_at    │
└─────────────────┘
```

### Cómo funciona RAG en la Base de Datos

**RAG = Retrieval-Augmented Generation** (Generación Aumentada por Recuperación)

#### Fase 1: Indexación (cuando subes un documento)

```
📄 PDF → Texto extraído → División en chunks → Embeddings → BD Vectorial

Ejemplo:
"La derivada de una función..." → [0.234, -0.456, 0.789, ...] (768 números)
                                         ↓
                                  Se guarda en PostgreSQL
```

#### Fase 2: Búsqueda (cuando haces una pregunta)

```
Pregunta: "¿Qué es una derivada?"
    ↓
Embedding de la pregunta: [0.245, -0.432, 0.801, ...]
    ↓
Búsqueda vectorial en BD (similitud coseno)
    ↓
Chunks más relevantes:
  1. "La derivada de una función..." (similitud: 87%)
  2. "El concepto de derivada..." (similitud: 79%)
  3. "Para calcular derivadas..." (similitud: 72%)
    ↓
Estos chunks se envían como contexto a la IA
    ↓
IA genera respuesta basada en el contexto
```

### Función clave: `buscar_chunks_similares()`

Esta función de PostgreSQL realiza la búsqueda vectorial:

```sql
CREATE OR REPLACE FUNCTION buscar_chunks_similares(
  query_embedding vector(768),
  usuario_id uuid,
  limite int DEFAULT 5,
  umbral_similitud float DEFAULT 0.25
)
RETURNS TABLE (
  chunk_text text,
  document_id uuid,
  file_name text,
  similitud float
)
```

**¿Cómo funciona?**
1. Recibe el vector de la pregunta (768 dimensiones)
2. Calcula la distancia coseno con todos los chunks del usuario
3. Filtra por similitud > 25%
4. Retorna los 5 chunks más relevantes

### Seguridad: Row Level Security (RLS)

Todas las tablas tienen **RLS activado**, lo que garantiza:

- ✅ Cada usuario solo ve sus propios datos
- ✅ No se pueden acceder documentos de otros usuarios
- ✅ Las políticas se aplican a nivel de base de datos
- ✅ Incluso con acceso directo a la BD, RLS protege los datos

**Ejemplo de política:**
```sql
-- Un usuario solo puede ver sus propios cursos
CREATE POLICY "Users can only see their own courses"
ON courses FOR SELECT
USING (auth.uid() = user_id);
```

---

## ⚙️ Backend

### Stack Tecnológico

```
Node.js + Express + Supabase + Google Gemini AI
```

**Componentes principales:**
- **Express:** Framework web para APIs REST
- **Supabase Client:** Conexión a base de datos y autenticación
- **Google Gemini:** IA para chat y generación de embeddings
- **pdf-parse:** Extracción de texto de PDFs
- **Multer:** Manejo de uploads de archivos

### Arquitectura: MVC + Servicios

```
┌─────────────────────────────────────────────────┐
│              ARQUITECTURA BACKEND               │
├─────────────────────────────────────────────────┤
│                                                 │
│  Cliente (Frontend)                             │
│       ↓                                         │
│  ┌─────────────────┐                            │
│  │   MIDDLEWARE    │  • JWT validation          │
│  │                 │  • Error handling          │
│  └────────┬────────┘  • CORS                    │
│           ↓                                     │
│  ┌─────────────────┐                            │
│  │   CONTROLLERS   │  • authController          │
│  │                 │  • courseController        │
│  └────────┬────────┘  • documentController      │
│           ↓           • chatController          │
│  ┌─────────────────┐                            │
│  │    SERVICES     │  • documentService         │
│  │                 │  • embeddingService        │
│  └────────┬────────┘  • searchService           │
│           ↓           • chatService             │
│  ┌─────────────────┐                            │
│  │   DATABASE      │  • Supabase (PostgreSQL)   │
│  │   & AI APIs     │  • Google Gemini           │
│  └─────────────────┘                            │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Flujo de Funcionamiento

#### 1️⃣ **Flujo de Subida de Documento**

```
Usuario sube PDF (Frontend)
         ↓
POST /api/documents
         ↓
authMiddleware (valida JWT)
         ↓
documentController.uploadDocument()
         ↓
documentService.extractTextFromFile() → Extrae texto del PDF
         ↓
documentService.splitIntoChunks() → Divide en fragmentos de 500 chars
         ↓
embeddingService.generateEmbeddingsBatch() → Convierte a vectores (768D)
         ↓
Guarda en Supabase:
  • documents (metadatos)
  • document_chunks (texto + embeddings)
         ↓
Respuesta: {success: true, document_id: "..."}
```

**Tiempo estimado:** 10-20 segundos para un PDF de 10 páginas

#### 2️⃣ **Flujo de Chat RAG**

```
Usuario pregunta: "¿Qué es una derivada?" (Frontend)
         ↓
POST /api/chat
         ↓
authMiddleware (valida JWT)
         ↓
chatController.sendMessage()
         ↓
embeddingService.generateEmbedding(pregunta) → Vector 768D
         ↓
searchService.searchSimilarChunks() → Busca chunks relevantes
         ↓
supabase.rpc('buscar_chunks_similares') → Búsqueda vectorial
         ↓
Obtiene 5 chunks más similares (similitud > 25%)
         ↓
chatService.buildRAGPrompt() → Construye prompt con contexto
         ↓
"Según estos documentos: [chunk1, chunk2...]
 Pregunta: ¿Qué es una derivada?
 Responde basándote SOLO en la información proporcionada."
         ↓
Gemini genera respuesta contextualizada
         ↓
Guarda en chat_history (user + assistant messages)
         ↓
Respuesta: {question, answer, sources: [{document, similarity}]}
```

**Tiempo estimado:** 2-5 segundos por pregunta

### APIs Principales

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/auth/register` | POST | Registro de usuario |
| `/api/auth/login` | POST | Inicio de sesión (JWT) |
| `/api/courses` | GET | Listar cursos del usuario |
| `/api/courses` | POST | Crear nuevo curso |
| `/api/documents` | POST | Subir documento PDF |
| `/api/documents/:id` | DELETE | Eliminar documento |
| `/api/chat` | POST | Enviar mensaje (RAG) |
| `/api/chat/history/:courseId` | GET | Historial de chat |

### Características Clave

✅ **Pipeline RAG completo:** Extracción → Chunking → Embeddings → Búsqueda → Generación

✅ **Procesamiento asíncrono:** Los documentos se procesan sin bloquear otras operaciones

✅ **Batch processing:** Los embeddings se generan en lotes para optimizar llamadas a la API

✅ **Caché de embeddings:** Los vectores se guardan en BD, no se recalculan

✅ **Error handling robusto:** Try-catch en todos los controladores, mensajes descriptivos

✅ **Logging detallado:** Cada operación registra su estado para debugging

---

## 🎨 Frontend

### Stack Tecnológico

```
Next.js 14 + React 18 + TailwindCSS + Supabase Auth
```

**Componentes principales:**
- **Next.js App Router:** Sistema de rutas basado en archivos
- **React Hooks:** useState, useEffect, useContext para estado
- **TailwindCSS:** Estilos utilitarios para diseño responsive
- **Axios:** Cliente HTTP para llamadas al backend
- **AuthContext:** Gestión global de autenticación

### Arquitectura: Component-Based

```
┌─────────────────────────────────────────────────┐
│            ARQUITECTURA FRONTEND                │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌─────────────────┐                            │
│  │   NAVEGADOR     │                            │
│  └────────┬────────┘                            │
│           ↓                                     │
│  ┌─────────────────┐                            │
│  │  NEXT.JS ROUTER │  • / (landing)             │
│  │                 │  • /login                  │
│  └────────┬────────┘  • /dashboard             │
│           ↓           • /courses/:id/chat      │
│  ┌─────────────────┐                            │
│  │   CONTEXTS      │  • AuthContext             │
│  │                 │    (usuario, login/logout) │
│  └────────┬────────┘                            │
│           ↓                                     │
│  ┌─────────────────┐                            │
│  │     PAGES       │  • Login/Register          │
│  │                 │  • Dashboard               │
│  └────────┬────────┘  • Course Detail          │
│           ↓           • Chat                   │
│  ┌─────────────────┐                            │
│  │   COMPONENTS    │  • Navbar                  │
│  │                 │  • CourseCard              │
│  └────────┬────────┘  • ChatMessage            │
│           ↓           • ChatInput              │
│  ┌─────────────────┐                            │
│  │   API CLIENT    │  • Axios configurado       │
│  │   (lib/api.js)  │  • Interceptors (JWT)      │
│  └────────┬────────┘                            │
│           ↓                                     │
│  Backend API (http://localhost:5000)            │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Flujo de Funcionamiento

#### 1️⃣ **Flujo de Autenticación**

```
Usuario visita /login
         ↓
Llena formulario (email, password)
         ↓
handleSubmit() → Valida inputs
         ↓
authContext.login(email, password)
         ↓
Supabase.auth.signInWithPassword()
         ↓
Recibe JWT token + user data
         ↓
AuthContext actualiza estado global
         ↓
Token se guarda en localStorage (persistencia)
         ↓
Redirige a /dashboard
         ↓
authMiddleware intercepta futuras peticiones
         ↓
Agrega: Authorization: Bearer {token}
```

#### 2️⃣ **Flujo de Chat**

```
Usuario navega a /courses/123/chat
         ↓
useEffect() → fetchChatHistory()
         ↓
GET /api/chat/history/123 (con JWT)
         ↓
Muestra historial previo
         ↓
Usuario escribe: "¿Qué es una derivada?"
         ↓
handleSendMessage() → Validación
         ↓
Muestra mensaje optimista (UI inmediata)
         ↓
POST /api/chat (con JWT + pregunta)
         ↓
Backend procesa (RAG pipeline)
         ↓
Recibe: {question, answer, sources: [...]}
         ↓
Actualiza estado: messages = [...messages, userMsg, aiMsg]
         ↓
Renderiza ChatMessage components
         ↓
Usuario ve respuesta + fuentes citadas
```

### Componentes Principales

#### **Navbar**
Barra de navegación superior con logo, enlaces y botón de logout

#### **CourseCard**
Tarjeta visual que muestra:
- Nombre del curso
- Descripción
- Número de documentos
- Botón de eliminar

#### **DocumentCard**
Muestra documento con:
- Nombre del archivo
- Estado (procesando/completado/error)
- Metadatos (páginas, tamaño, chunks)
- Acciones (eliminar, reintentar)

#### **ChatMessage**
Renderiza mensaje individual:
- **Usuario:** Alineado a la derecha (azul)
- **IA:** Alineado a la izquierda (gris) con badge "AI"
- **Fuentes:** Lista de documentos consultados con % de relevancia

#### **ChatInput**
Input inteligente con:
- Auto-resize al escribir
- Enter para enviar, Shift+Enter para nueva línea
- Deshabilitar mientras carga
- Contador de caracteres

### Diseño Responsive

El diseño se adapta automáticamente a diferentes dispositivos:

```
📱 Móvil (< 640px)
  • 1 columna para cursos
  • Navbar colapsado
  • Chat a pantalla completa

💻 Tablet (640-1024px)
  • 2 columnas para cursos
  • Navbar expandido
  • Sidebar opcional

🖥️ Desktop (> 1024px)
  • 3 columnas para cursos
  • Layout completo
  • Chat con sidebar permanente
```

### Optimizaciones

✅ **Lazy Loading:** Componentes pesados se cargan solo cuando se necesitan

✅ **Memoización:** `useMemo` y `useCallback` para evitar re-renders innecesarios

✅ **Debounce:** Búsquedas se retrasan 500ms para evitar peticiones excesivas

✅ **Optimistic UI:** Mensajes se muestran inmediatamente antes de confirmar con backend

✅ **Error Boundaries:** Captura errores de React sin romper toda la app

---

## 🔌 MCP - Model Context Protocol

### ¿Qué es MCP?

**Model Context Protocol** es un protocolo estándar que permite a las aplicaciones de IA comunicarse con fuentes de datos externas de manera segura y consistente.

**Analogía:** Es como un **traductor universal** entre la IA y la base de datos.

### ¿Cómo funciona en este proyecto?

```
┌───────────────────────────────────────────────┐
│         FLUJO MCP EN EL PROYECTO              │
├───────────────────────────────────────────────┤
│                                               │
│  Backend (Node.js)                            │
│       ↓                                       │
│  Supabase Client (@supabase/supabase-js)      │
│       ↓                                       │
│  supabase.rpc('buscar_chunks_similares', {    │
│    query_embedding: [0.234, -0.456, ...],     │
│    usuario_id: "uuid",                        │
│    limite: 5                                  │
│  })                                           │
│       ↓                                       │
│  ┌──────────────────────────────────┐         │
│  │        MCP LAYER                 │         │
│  │  • Valida credenciales           │         │
│  │  • Traduce RPC a SQL             │         │
│  │  • Ejecuta query en PostgreSQL   │         │
│  └──────────────┬───────────────────┘         │
│                 ↓                             │
│  PostgreSQL + pgvector                        │
│  • Ejecuta búsqueda vectorial                 │
│  • Retorna chunks relevantes                  │
│                 ↓                             │
│  MCP formatea respuesta                       │
│                 ↓                             │
│  Backend recibe: [{chunk_text, similitud}]    │
│                 ↓                             │
│  Construye contexto para IA                   │
│                                               │
└───────────────────────────────────────────────┘
```

### Ventajas del MCP

✅ **Seguridad:** Credenciales centralizadas, autenticación integrada

✅ **Consistencia:** Mismo protocolo para diferentes fuentes de datos

✅ **Escalabilidad:** Fácil agregar nuevas fuentes (APIs, otras BDs)

✅ **Mantenibilidad:** Configuración declarativa (JSON), menos código

### Configuración

El MCP se configura en `mcp/mcp.json`:

```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres", "postgresql://..."],
      "env": {
        "SUPABASE_URL": "https://tu-proyecto.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "..."
      }
    }
  }
}
```

**⚠️ IMPORTANTE:** La carpeta `/mcp/` completa está en `.gitignore` por seguridad.

### Ejemplo de uso real

```javascript
// Backend: src/services/searchService.js

import { supabase } from '../config/supabase.js';

export async function searchSimilarChunks(queryEmbedding, userId) {
  // Llamada RPC a través de MCP
  const { data, error } = await supabase.rpc('buscar_chunks_similares', {
    query_embedding: queryEmbedding,  // Vector 768D
    usuario_id: userId,
    limite: 5,
    umbral_similitud: 0.25
  });
  
  // MCP se encarga de:
  // 1. Autenticar con Supabase
  // 2. Traducir a SQL nativo
  // 3. Ejecutar búsqueda vectorial
  // 4. Retornar resultados formateados
  
  return data;
}
```

---

## 🚀 Instalación Rápida

### Requisitos

- **Node.js** v18+ ([descargar](https://nodejs.org/))
- **npm** v9+
- **Cuenta Supabase** ([crear gratis](https://supabase.com))
- **Google AI API Key** ([obtener](https://aistudio.google.com/app/apikey))

### Paso 1: Clonar repositorio

```bash
git clone <tu-repositorio>
cd proyecto_final_b
```

### Paso 2: Instalar dependencias

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Paso 3: Configurar variables de entorno

**Backend:** `backend/.env`
```env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
GOOGLE_AI_API_KEY=tu_api_key
PORT=5000
```

**Frontend:** `frontend/.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Paso 4: Configurar base de datos

1. Ve a tu proyecto Supabase → SQL Editor
2. Ejecuta el script `database/schema.sql`
3. Verifica que las tablas se crearon correctamente

### Paso 5: Ejecutar

```bash
# Terminal 1 - Backend
cd backend
npm run dev
# → http://localhost:5000

# Terminal 2 - Frontend
cd frontend
npm run dev
# → http://localhost:3000
```

### Paso 6: Probar

1. Abre http://localhost:3000
2. Regístrate con un email
3. Crea un curso
4. Sube un PDF
5. Ve al chat y pregunta sobre el documento

---

## 📚 Documentación Completa

Para información detallada sobre cada componente del sistema, consulta:

📖 **[DATABASE.md](./Documentacion_final/DATABASE.md)**
- Arquitectura completa de base de datos
- Diccionario de datos (todas las tablas)
- Explicación detallada del sistema vectorial
- Cómo funciona RAG paso a paso
- Políticas de seguridad (RLS)
- Funciones PostgreSQL documentadas

📖 **[BACKEND.md](./Documentacion_final/BACKEND.md)**
- Arquitectura MVC + Servicios
- Documentación de todos los endpoints
- Request/Response examples
- Flujos de datos completos
- Servicios (Document, Embedding, Search, Chat)
- Manejo de errores
- Optimizaciones de performance

📖 **[FRONTEND.md](./Documentacion_final/FRONTEND.md)**
- Arquitectura de componentes
- Sistema de rutas (Next.js App Router)
- Documentación de todos los componentes
- Gestión de estado (Context API)
- Integración con backend
- Diseño UI/UX
- Optimizaciones y best practices

📖 **[MCP.md](./Documentacion_final/MCP.md)**
- ¿Qué es Model Context Protocol?
- Configuración completa de Supabase MCP
- Variables de entorno
- Solución de problemas comunes
- Seguridad y rotación de claves
- Ejemplos de uso

---

## 🔒 Seguridad

Este proyecto implementa múltiples capas de seguridad:

- ✅ **Row Level Security (RLS)** en todas las tablas
- ✅ **JWT Authentication** con Supabase
- ✅ **Variables de entorno** para credenciales sensibles
- ✅ **Service Role Key** solo en backend
- ✅ **CORS** configurado correctamente
- ✅ **Validación de inputs** en backend y frontend
- ✅ **Gitignore** completo (no se suben secrets)

---

## 📊 Tecnologías Utilizadas

| Categoría | Tecnología |
|-----------|-----------|
| **Frontend** | Next.js 14, React 18, TailwindCSS |
| **Backend** | Node.js, Express |
| **Base de Datos** | PostgreSQL, pgvector, Supabase |
| **IA** | Google Gemini 2.0 Flash, text-embedding-004 |
| **Autenticación** | Supabase Auth (JWT) |
| **Protocolo** | Model Context Protocol (MCP) |
| **Storage** | Supabase Storage |

---

## 🎯 Características Principales

✅ Sistema RAG completo (Retrieval-Augmented Generation)
✅ Base de datos vectorial con búsqueda semántica
✅ Chat inteligente contextualizado
✅ Gestión de cursos y documentos
✅ Historial de conversaciones persistente
✅ Procesamiento automático de PDFs
✅ Embeddings vectoriales (768 dimensiones)
✅ Interfaz responsive y moderna
✅ Seguridad multinivel (RLS + JWT)
✅ Documentación completa y profesional

---

## 👨‍💻 Autor

Desarrollado como proyecto final del Módulo 3 - Desarrollo Web

---

## 📄 Licencia

Este proyecto es de código abierto bajo licencia MIT.

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Para cambios importantes:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

**🚀 ¡Comienza a aprender con IA hoy mismo! 📚**
