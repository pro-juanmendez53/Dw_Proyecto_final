# 🔌 Documentación MCP - Model Context Protocol

> **Autor:** Arquitecto de Software & Analista de Sistemas  
> **Fecha:** Noviembre 2025  
> **Versión:** 1.0

---

## 📑 Índice

1. [¿Qué es MCP?](#qué-es-mcp)
2. [¿Por qué usamos MCP en este proyecto?](#por-qué-usamos-mcp-en-este-proyecto)
3. [Arquitectura del MCP](#arquitectura-del-mcp)
4. [Configuración del Proyecto](#configuración-del-proyecto)
5. [Estructura de Archivos MCP](#estructura-de-archivos-mcp)
6. [Instalación y Setup](#instalación-y-setup)
7. [Configuración de Supabase MCP](#configuración-de-supabase-mcp)
8. [Variables de Entorno](#variables-de-entorno)
9. [Uso del MCP Server](#uso-del-mcp-server)
10. [Solución de Problemas](#solución-de-problemas)
11. [Seguridad y Buenas Prácticas](#seguridad-y-buenas-prácticas)
12. [Referencias](#referencias)

---

## 🤔 ¿Qué es MCP?

### Definición Técnica

**Model Context Protocol (MCP)** es un protocolo estándar abierto que permite a las aplicaciones de IA comunicarse con fuentes de datos externas de manera consistente y segura.

**Analogía simple:** Imagina que el MCP es como un **traductor universal** que permite que distintos sistemas hablen el mismo idioma. Es como un adaptador que conecta tu sistema de IA con bases de datos, APIs, o servicios externos sin que necesites escribir código específico para cada uno.

### Características Principales

```
┌─────────────────────────────────────────────┐
│         MODEL CONTEXT PROTOCOL (MCP)        │
├─────────────────────────────────────────────┤
│                                             │
│  ✅ Protocolo estandarizado                │
│  ✅ Comunicación bidireccional              │
│  ✅ Soporte para múltiples fuentes de datos│
│  ✅ Seguro (autenticación integrada)        │
│  ✅ Extensible (plugins y conectores)       │
│  ✅ Agnóstico de lenguaje                   │
│                                             │
└─────────────────────────────────────────────┘
```

### ¿Cómo funciona?

```
┌──────────────────────────────────────────────────────┐
│              FLUJO DE COMUNICACIÓN MCP               │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌─────────────────┐                                │
│  │  Aplicación IA  │  (Claude, GPT, Gemini, etc.)   │
│  │   (Cliente)     │                                │
│  └────────┬────────┘                                │
│           │                                          │
│           │ Envía petición en formato MCP           │
│           ▼                                          │
│  ┌─────────────────┐                                │
│  │   MCP Server    │  (Servidor intermediario)      │
│  │  (Middleware)   │                                │
│  └────────┬────────┘                                │
│           │                                          │
│           │ Traduce y ejecuta                        │
│           ▼                                          │
│  ┌─────────────────┐                                │
│  │  Fuente de Datos│  (Supabase, PostgreSQL, etc.)  │
│  │  (Proveedor)    │                                │
│  └─────────────────┘                                │
│                                                      │
└──────────────────────────────────────────────────────┘
```

**Ejemplo práctico:**
```
1. Usuario le pide a un asistente IA: "¿Cuántos cursos tengo?"
2. IA envía petición MCP: "query_database(table='courses')"
3. MCP Server traduce a: SELECT COUNT(*) FROM courses WHERE user_id = 'xyz'
4. Supabase ejecuta query y devuelve: { count: 5 }
5. MCP Server formatea respuesta
6. IA responde al usuario: "Tienes 5 cursos"
```

---

## 🎯 ¿Por qué usamos MCP en este proyecto?

### Ventajas para nuestro sistema RAG

1. **Acceso directo a Supabase desde IA**
   - La IA puede consultar directamente la base de datos
   - No necesita intermediarios adicionales
   - Reduce latencia en respuestas

2. **Seguridad integrada**
   - Autenticación con tokens
   - Row Level Security (RLS) respetado
   - Credenciales centralizadas

3. **Escalabilidad**
   - Fácil agregar nuevas fuentes de datos
   - Plugins para diferentes servicios
   - Configuración modular

4. **Desarrollo ágil**
   - Configuración declarativa (JSON)
   - No requiere código adicional
   - Fácil mantenimiento

### Flujo en nuestro proyecto

```
Usuario pregunta en Chat
         ↓
Frontend envía a Backend
         ↓
Backend genera embeddings (Gemini)
         ↓
Backend busca chunks similares (Supabase via MCP)
         ↓
Backend construye prompt con contexto
         ↓
Gemini genera respuesta
         ↓
Respuesta mostrada al usuario
```

---

## 🏗️ Arquitectura del MCP

### Componentes del Sistema

```
┌─────────────────────────────────────────────────────────┐
│              ARQUITECTURA MCP EN EL PROYECTO            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────────────────────────────┐          │
│  │         CAPA DE APLICACIÓN               │          │
│  │  • Backend Node.js + Express             │          │
│  │  • Servicios (Chat, Search, Embedding)   │          │
│  └────────────────┬─────────────────────────┘          │
│                   │                                     │
│                   │ Usa SDK de Supabase                 │
│                   ▼                                     │
│  ┌──────────────────────────────────────────┐          │
│  │         SUPABASE CLIENT                  │          │
│  │  • @supabase/supabase-js                 │          │
│  │  • Autenticación JWT                     │          │
│  │  • RPC calls                             │          │
│  └────────────────┬─────────────────────────┘          │
│                   │                                     │
│                   │ Protocolo MCP                       │
│                   ▼                                     │
│  ┌──────────────────────────────────────────┐          │
│  │         MCP SERVER                       │          │
│  │  • Configurado en mcp/mcp.json           │          │
│  │  • Credenciales en .env                  │          │
│  │  • Conectores a Supabase                 │          │
│  └────────────────┬─────────────────────────┘          │
│                   │                                     │
│                   │ PostgreSQL Wire Protocol            │
│                   ▼                                     │
│  ┌──────────────────────────────────────────┐          │
│  │         SUPABASE BACKEND                 │          │
│  │  • PostgreSQL + pgvector                 │          │
│  │  • Row Level Security                    │          │
│  │  • Database Functions                    │          │
│  └──────────────────────────────────────────┘          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Tipos de Operaciones MCP

| Operación | Descripción | Ejemplo en el proyecto |
|-----------|-------------|------------------------|
| **Query** | Consultar datos | Buscar chunks similares |
| **Insert** | Insertar datos | Guardar nuevo documento |
| **Update** | Actualizar datos | Modificar estado de procesamiento |
| **Delete** | Eliminar datos | Borrar documento |
| **RPC** | Llamar funciones | buscar_chunks_similares() |

---

## 📂 Estructura de Archivos MCP

### Ubicación en el proyecto

```
proyecto_final_b/
│
├── mcp/                          # Carpeta MCP (⚠️ EN .gitignore)
│   ├── mcp.json                 # Configuración principal del MCP
│   └── README.md                # Instrucciones de configuración
│
├── backend/
│   ├── .env                     # Variables de entorno (credenciales)
│   └── src/
│       ├── config/
│       │   └── supabase.js     # Cliente Supabase configurado
│       └── services/
│           └── searchService.js # Usa Supabase con MCP
│
└── .gitignore                    # ⚠️ IMPORTANTE: /mcp/ debe estar aquí
```

### ⚠️ Advertencia de Seguridad

```
🚨 LA CARPETA mcp/ COMPLETA DEBE ESTAR EN .gitignore 🚨

❌ NO SUBIR A GIT:
   - mcp/mcp.json (contiene estructura de conexión)
   - Cualquier archivo con credenciales

✅ SÍ COMPARTIR:
   - mcp.json.example (plantilla sin credenciales)
   - Documentación de setup
```

---

## 🛠️ Instalación y Setup

### Paso 1: Instalar Dependencias

```bash
# Desde la carpeta del proyecto
cd proyecto_final_b

# Instalar Supabase JS Client (si no está instalado)
npm install @supabase/supabase-js
```

### Paso 2: Crear estructura de carpetas

```bash
# Crear carpeta MCP (si no existe)
mkdir mcp

# Crear archivo de configuración
cd mcp
touch mcp.json
touch README.md
```

### Paso 3: Configurar .gitignore

Asegurarse que el archivo `.gitignore` en la raíz del proyecto incluya:

```gitignore
# Carpeta MCP completa (contiene configuraciones sensibles)
/mcp/

# Variables de entorno
backend/.env
frontend/.env.local

# Otros archivos sensibles
.env
.env.local
.env.production
```

---

## ⚙️ Configuración de Supabase MCP

### Archivo: `mcp/mcp.json`

Este archivo configura la conexión MCP con Supabase.

**⚠️ NOTA:** Este archivo NO debe subirse a Git. Solo uso local/servidor.

```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres",
        "postgresql://[USUARIO]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]"
      ],
      "env": {
        "SUPABASE_URL": "https://tu-proyecto.supabase.co",
        "SUPABASE_ANON_KEY": "tu-anon-key-aqui",
        "SUPABASE_SERVICE_ROLE_KEY": "tu-service-role-key-aqui"
      }
    }
  }
}
```

### Plantilla de configuración: `mcp/mcp.json.example`

**✅ Este archivo SÍ puede compartirse (sin credenciales reales):**

```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres",
        "postgresql://[USUARIO]:[PASSWORD]@[HOST]:[PUERTO]/postgres"
      ],
      "env": {
        "SUPABASE_URL": "https://tu-proyecto-id.supabase.co",
        "SUPABASE_ANON_KEY": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "SUPABASE_SERVICE_ROLE_KEY": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
      }
    }
  },
  "_comments": {
    "info": "Plantilla de configuración MCP para Supabase",
    "setup": [
      "1. Copia este archivo como mcp.json",
      "2. Reemplaza los valores entre corchetes con tus credenciales reales",
      "3. NUNCA subas el archivo mcp.json a Git",
      "4. Obtén las credenciales desde: https://app.supabase.com/project/[tu-proyecto]/settings/api"
    ],
    "placeholders": {
      "[USUARIO]": "Usuario de PostgreSQL (generalmente: postgres.xxxxx)",
      "[PASSWORD]": "Contraseña de la base de datos",
      "[HOST]": "Host de Supabase (ej: db.xxxxx.supabase.co)",
      "[PUERTO]": "Puerto (generalmente: 5432)",
      "SUPABASE_URL": "URL pública de tu proyecto Supabase",
      "SUPABASE_ANON_KEY": "Clave pública anon del proyecto",
      "SUPABASE_SERVICE_ROLE_KEY": "Clave privada service_role (⚠️ MUY SENSIBLE)"
    },
    "security": "⚠️ IMPORTANTE: La carpeta /mcp/ debe estar en .gitignore"
  }
}
```

### ¿Dónde obtener las credenciales?

**1. Acceder a Supabase Dashboard:**
```
https://app.supabase.com/project/[tu-proyecto-id]/settings/api
```

**2. Copiar credenciales necesarias:**

```
┌─────────────────────────────────────────────────┐
│        CREDENCIALES DE SUPABASE                 │
├─────────────────────────────────────────────────┤
│                                                 │
│ Project URL:                                    │
│ https://xxxxxxxxxxxxx.supabase.co               │
│                                                 │
│ anon public key:                                │
│ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3...  │
│ (⚠️ Puede ser pública, limitada por RLS)        │
│                                                 │
│ service_role key:                               │
│ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3...  │
│ (🚨 SECRETO - Bypass RLS, solo backend)        │
│                                                 │
└─────────────────────────────────────────────────┘
```

**3. Connection String (PostgreSQL):**

Ir a: `Settings → Database → Connection String → URI`

```
postgresql://postgres.[REFERENCIA]:[PASSWORD]@[HOST]:5432/postgres
```

**Ejemplo real (con datos ficticios):**
```
postgresql://postgres.abcd1234:MiPassword123@db.abcd1234xyz.supabase.co:5432/postgres
```

---

## 🔐 Variables de Entorno

### Backend: `backend/.env`

Las mismas credenciales deben estar en el archivo `.env` del backend:

```bash
# Supabase Configuration
SUPABASE_URL=https://tu-proyecto-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# PostgreSQL Connection (para MCP)
DATABASE_URL=postgresql://postgres.xxxxx:password@db.xxxxx.supabase.co:5432/postgres

# Google AI (Gemini)
GOOGLE_AI_API_KEY=AIzaSy...

# Server Config
PORT=5000
NODE_ENV=development
```

### Frontend: `frontend/.env.local`

El frontend solo necesita las credenciales públicas:

```bash
# Supabase Public Configuration
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000
```

**⚠️ IMPORTANTE:** Variables con `NEXT_PUBLIC_` son accesibles en el cliente (navegador), por eso solo se incluyen las públicas (`anon key`).

---

## 🚀 Uso del MCP Server

### Inicialización en el código

**Backend: `src/config/supabase.js`**

```javascript
import { createClient } from '@supabase/supabase-js';

// Configuración desde variables de entorno
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Backend usa service_role

if (!supabaseUrl || !supabaseKey) {
  throw new Error('⚠️ Faltan credenciales de Supabase en .env');
}

// Crear cliente Supabase (MCP se configura automáticamente)
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

console.log('✅ Cliente Supabase inicializado con MCP');
```

### Ejemplo de uso: Búsqueda de vectores

**Backend: `src/services/searchService.js`**

```javascript
import { supabase } from '../config/supabase.js';

export async function searchSimilarChunks(queryEmbedding, courseId, limit = 5, threshold = 0.25, userId) {
  try {
    // Llamada RPC a través de MCP
    const { data, error } = await supabase.rpc('buscar_chunks_similares', {
      query_embedding: queryEmbedding,  // Vector de 768 dimensiones
      usuario_id: userId,               // UUID del usuario
      limite: limit,                    // Número de resultados
      umbral_similitud: threshold       // Filtro de relevancia
    });

    if (error) {
      console.error('❌ Error en búsqueda MCP:', error);
      throw error;
    }

    console.log(`✅ MCP encontró ${data.length} chunks relevantes`);
    return data;

  } catch (error) {
    console.error('❌ Error en searchSimilarChunks:', error);
    throw error;
  }
}
```

### Flujo completo de una operación

```
1. Cliente hace petición: POST /api/chat
                ↓
2. Backend recibe pregunta: "¿Qué es una derivada?"
                ↓
3. Backend genera embedding con Gemini (768 dim)
                ↓
4. Backend llama searchSimilarChunks()
                ↓
5. searchService usa supabase.rpc()
                ↓
6. Supabase Client envía petición MCP
                ↓
7. MCP Server traduce a PostgreSQL query
                ↓
8. PostgreSQL ejecuta función buscar_chunks_similares()
                ↓
9. pgvector calcula similaridades coseno
                ↓
10. Retorna chunks con similitud > 0.25
                ↓
11. MCP Server formatea respuesta
                ↓
12. Backend construye contexto y genera respuesta con IA
                ↓
13. Cliente recibe respuesta con fuentes
```

---

## 🐛 Solución de Problemas

### Error: "Failed to connect to Supabase"

**Síntomas:**
```
Error: connect ECONNREFUSED
Failed to initialize Supabase client
```

**Soluciones:**

1. **Verificar credenciales en `.env`:**
   ```bash
   # Asegurar que existen y son correctas
   echo $SUPABASE_URL
   echo $SUPABASE_SERVICE_ROLE_KEY
   ```

2. **Verificar formato de la URL:**
   ```bash
   # Correcto:
   SUPABASE_URL=https://abcd1234.supabase.co
   
   # Incorrecto:
   SUPABASE_URL=abcd1234.supabase.co  # Falta https://
   SUPABASE_URL=https://abcd1234.supabase.co/  # Sobra /
   ```

3. **Verificar conectividad:**
   ```bash
   # Probar conexión desde terminal
   curl https://tu-proyecto.supabase.co
   ```

---

### Error: "RLS policy violation"

**Síntomas:**
```
Error: new row violates row-level security policy
```

**Causa:** El backend está usando `anon key` en lugar de `service_role key`.

**Solución:**

```javascript
// ❌ Incorrecto (usa anon key)
const supabase = createClient(supabaseUrl, process.env.SUPABASE_ANON_KEY);

// ✅ Correcto (usa service_role key para backend)
const supabase = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY);
```

---

### Error: "Function buscar_chunks_similares does not exist"

**Síntomas:**
```
Error: function public.buscar_chunks_similares(...) does not exist
```

**Soluciones:**

1. **Verificar que la función existe en Supabase:**
   ```sql
   -- Ejecutar en SQL Editor de Supabase
   SELECT routine_name 
   FROM information_schema.routines 
   WHERE routine_name = 'buscar_chunks_similares';
   ```

2. **Recrear la función si no existe:**
   Ver documentación `DATABASE.md` para el código SQL completo.

3. **Verificar permisos:**
   ```sql
   -- Dar permisos de ejecución
   GRANT EXECUTE ON FUNCTION buscar_chunks_similares TO authenticated;
   GRANT EXECUTE ON FUNCTION buscar_chunks_similares TO service_role;
   ```

---

### Error: "MCP configuration not found"

**Síntomas:**
```
Error: Cannot find mcp/mcp.json
MCP Server failed to start
```

**Soluciones:**

1. **Verificar que existe `mcp/mcp.json`:**
   ```bash
   ls -la mcp/
   # Debe mostrar: mcp.json
   ```

2. **Crear desde plantilla:**
   ```bash
   cp mcp/mcp.json.example mcp/mcp.json
   # Editar y agregar credenciales reales
   ```

3. **Verificar formato JSON:**
   ```bash
   # Validar JSON
   cat mcp/mcp.json | python -m json.tool
   ```

---

### Error: "Invalid JWT token"

**Síntomas:**
```
Error: JWT expired
Error: Invalid token signature
```

**Soluciones:**

1. **Regenerar claves en Supabase:**
   - Ir a `Settings → API → Reset API keys`
   - Copiar nuevas claves
   - Actualizar `.env` y `mcp.json`

2. **Verificar que no haya espacios extras:**
   ```bash
   # Incorrecto (espacio al final)
   SUPABASE_ANON_KEY=eyJhbGciOi... 
   
   # Correcto
   SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

3. **Reiniciar servidor:**
   ```bash
   # Recargar variables de entorno
   npm run dev
   ```

---

## 🔒 Seguridad y Buenas Prácticas

### 1. Gestión de Credenciales

```
┌─────────────────────────────────────────────────┐
│         NIVELES DE SEGURIDAD                    │
├─────────────────────────────────────────────────┤
│                                                 │
│ 🔓 PÚBLICA (Frontend):                          │
│    • SUPABASE_URL                               │
│    • SUPABASE_ANON_KEY                          │
│    → Protegida por RLS                          │
│                                                 │
│ 🔐 PRIVADA (Backend):                           │
│    • SUPABASE_SERVICE_ROLE_KEY                  │
│    → Bypass RLS, solo servidor                  │
│                                                 │
│ 🚨 CRÍTICA (Database):                          │
│    • DATABASE_URL (connection string)           │
│    • Contraseña de PostgreSQL                   │
│    → Acceso completo a DB                       │
│                                                 │
└─────────────────────────────────────────────────┘
```

### 2. Checklist de Seguridad

```
✅ /mcp/ folder está en .gitignore
✅ backend/.env está en .gitignore
✅ frontend/.env.local está en .gitignore
✅ mcp.json.example NO contiene credenciales reales
✅ Service role key solo en backend (nunca en frontend)
✅ Anon key usada en frontend con RLS activo
✅ Connection string no expuesta en logs
✅ Variables de entorno validadas al inicio
✅ No hay credenciales en código fuente
✅ README.md tiene instrucciones de setup
```

### 3. Rotación de Claves

**¿Cuándo rotar claves?**
- Cada 90 días (buena práctica)
- Cuando un miembro del equipo se va
- Después de una exposición accidental
- Antes de deployment a producción

**Proceso de rotación:**

```bash
# 1. Generar nuevas claves en Supabase Dashboard
#    Settings → API → Reset API keys

# 2. Actualizar archivos locales
#    backend/.env
#    mcp/mcp.json

# 3. Actualizar en servidor de producción
#    (variables de entorno del hosting)

# 4. Reiniciar servicios
npm run dev  # Local
# O reiniciar en servidor de producción

# 5. Verificar funcionamiento
curl http://localhost:5000/api/health
```

### 4. Logs y Debugging

**✅ Seguro para logs:**
```javascript
console.log('✅ Conectado a Supabase');
console.log('📊 Chunks encontrados:', data.length);
console.log('🔍 Usuario ID:', userId.substring(0, 8) + '...');
```

**❌ NUNCA en logs:**
```javascript
// ❌ PELIGROSO - Expone credenciales
console.log('API Key:', process.env.SUPABASE_SERVICE_ROLE_KEY);
console.log('Password:', databasePassword);
console.log('Token completo:', authToken);
```

### 5. Compartir configuración con el equipo

**Archivo seguro para compartir: `mcp/README.md`**

```markdown
# Configuración MCP - Setup Local

## Requisitos previos
- Node.js 18+
- Cuenta de Supabase
- Acceso al proyecto

## Setup

1. Copiar plantilla de configuración:
   ```bash
   cp mcp/mcp.json.example mcp/mcp.json
   ```

2. Obtener credenciales de Supabase:
   - URL del proyecto: [Dashboard > Settings > API]
   - Anon key: [Dashboard > Settings > API]
   - Service role key: [Dashboard > Settings > API]

3. Editar `mcp/mcp.json` con tus credenciales

4. Agregar al `.env` del backend

5. Verificar conexión:
   ```bash
   npm run dev
   # Debe mostrar: "✅ Cliente Supabase inicializado"
   ```

## ⚠️ IMPORTANTE
- NUNCA subir `mcp/mcp.json` a Git
- Usar solo `mcp.json.example` para referencia
- No compartir credenciales por chat/email
```

---

## 📚 Referencias

### Documentación Oficial

- **Model Context Protocol:** [https://modelcontextprotocol.io](https://modelcontextprotocol.io)
- **Supabase JS Client:** [https://supabase.com/docs/reference/javascript](https://supabase.com/docs/reference/javascript)
- **PostgreSQL Wire Protocol:** [https://www.postgresql.org/docs/current/protocol.html](https://www.postgresql.org/docs/current/protocol.html)

### Documentación del Proyecto

- `DATABASE.md` - Arquitectura de base de datos y funciones
- `BACKEND.md` - APIs y servicios del backend
- `FRONTEND.md` - Componentes y flujos del frontend

### Paquetes NPM relacionados

```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "@modelcontextprotocol/server-postgres": "^0.1.0"
  }
}
```

---

## 🔄 Diagrama Completo del Flujo MCP

```
┌───────────────────────────────────────────────────────────────────┐
│                    FLUJO COMPLETO RAG + MCP                       │
├───────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. Usuario escribe pregunta en Frontend                          │
│                    ↓                                              │
│  2. Frontend POST /api/chat                                       │
│                    ↓                                              │
│  3. Backend recibe y valida JWT                                   │
│                    ↓                                              │
│  4. Backend genera embedding (Gemini: 768 dim)                    │
│                    ↓                                              │
│  5. searchService.searchSimilarChunks()                           │
│                    ↓                                              │
│  6. supabase.rpc('buscar_chunks_similares', {...})                │
│                    ↓                                              │
│  ┌────────────────────────────────────────────────┐              │
│  │             MCP LAYER                          │              │
│  │  • Valida credenciales                         │              │
│  │  • Traduce RPC a SQL                           │              │
│  │  • Establece conexión PostgreSQL               │              │
│  └────────────────┬───────────────────────────────┘              │
│                   ↓                                               │
│  7. PostgreSQL ejecuta:                                           │
│     SELECT chunk_text, embedding <-> query AS similitud           │
│     FROM document_chunks                                          │
│     WHERE similitud > 0.25                                        │
│     ORDER BY similitud DESC                                       │
│     LIMIT 5                                                       │
│                    ↓                                              │
│  8. pgvector calcula distancias coseno                            │
│                    ↓                                              │
│  9. Retorna chunks con metadatos                                  │
│                    ↓                                              │
│  10. MCP formatea respuesta JSON                                  │
│                    ↓                                              │
│  11. Backend construye contexto:                                  │
│      "Según estos documentos: [chunk1, chunk2...]"                │
│                    ↓                                              │
│  12. Backend envía prompt a Gemini                                │
│                    ↓                                              │
│  13. Gemini genera respuesta con contexto                         │
│                    ↓                                              │
│  14. Backend formatea respuesta + fuentes                         │
│                    ↓                                              │
│  15. Frontend muestra respuesta con sources                       │
│                    ↓                                              │
│  16. Usuario ve respuesta con referencias                         │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🎓 Glosario MCP

| Término | Definición |
|---------|------------|
| **MCP** | Model Context Protocol - Protocolo estándar para conectar IA con datos |
| **MCP Server** | Servidor intermediario que traduce peticiones MCP |
| **Provider** | Fuente de datos (Supabase, PostgreSQL, API, etc.) |
| **Client** | Aplicación que consume el MCP (Backend, IA, etc.) |
| **RPC** | Remote Procedure Call - Llamada a función remota |
| **Service Role** | Clave con acceso total, bypass RLS |
| **Anon Key** | Clave pública, protegida por RLS |
| **Connection String** | URL de conexión a PostgreSQL |
| **Wire Protocol** | Protocolo de comunicación bajo nivel |

---

## ✅ Checklist de Configuración MCP

```
Antes de comenzar:
☐ Tengo acceso al dashboard de Supabase
☐ Tengo permisos de administrador del proyecto
☐ Node.js 18+ instalado localmente

Setup inicial:
☐ Crear carpeta mcp/
☐ Agregar /mcp/ a .gitignore
☐ Copiar mcp.json.example como mcp.json
☐ Obtener credenciales de Supabase
☐ Configurar mcp.json con credenciales reales
☐ Configurar backend/.env
☐ Instalar @supabase/supabase-js

Verificación:
☐ Backend inicia sin errores
☐ Logs muestran "✅ Cliente Supabase inicializado"
☐ Prueba de conexión exitosa
☐ RPC functions responden correctamente
☐ No hay warnings de seguridad

Seguridad:
☐ mcp.json NO está en Git
☐ .env NO está en Git
☐ Service role key solo en backend
☐ No hay credenciales en logs
☐ README.md tiene instrucciones de setup

Documentación:
☐ Equipo sabe dónde obtener credenciales
☐ Proceso de setup documentado
☐ Troubleshooting documentado
☐ Contactos de soporte definidos
```

---

**Documento creado por:** Equipo de Arquitectura de Software  
**Última actualización:** Noviembre 2025  
**Versión del sistema:** 1.0  
**Estado:** Producción ✅

---

## 📞 Soporte

Para problemas con la configuración MCP:

1. **Revisar esta documentación** (solución de problemas)
2. **Verificar logs del servidor** (errores específicos)
3. **Consultar DATABASE.md** (funciones de base de datos)
4. **Consultar BACKEND.md** (configuración de servicios)

---
