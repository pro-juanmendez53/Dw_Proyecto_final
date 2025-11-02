# 📚 Documentación Completa - Plataforma de Estudio con IA

Esta documentación te guiará por todos los aspectos del proyecto.

---

## 📖 Índice

1. [Descripción General](#descripción-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Instalación](#instalación)
4. [Configuración](#configuración)
5. [Desarrollo](#desarrollo)
6. [Deployment](#deployment)
7. [Solución de Problemas](#solución-de-problemas)

---

## 📋 Descripción General

Plataforma web que permite a estudiantes:
- ✅ Crear y organizar cursos
- ✅ Subir documentos PDF
- ✅ Chatear con IA sobre el contenido de sus documentos
- ✅ Usar RAG (Retrieval-Augmented Generation) para respuestas contextualizadas

### Tecnologías Principales
- **Frontend:** Next.js 14 + Tailwind CSS
- **Backend:** Node.js + Express
- **Base de Datos:** Supabase (PostgreSQL + pgvector)
- **IA:** Google Gemini 2.0 Flash + text-embedding-004
- **MCP:** Supabase MCP Server

---

## 🏗️ Arquitectura del Sistema

```
┌─────────────┐
│   Usuario   │
└──────┬──────┘
       │
       ↓
┌──────────────────────────────────────┐
│     Frontend (Next.js)               │
│  - React Components                  │
│  - Tailwind CSS                      │
│  - Supabase Auth                     │
└──────────────┬───────────────────────┘
               │ HTTP/REST
               ↓
┌──────────────────────────────────────┐
│     Backend (Express)                │
│  - API Routes                        │
│  - RAG Pipeline                      │
│  - Gemini Integration                │
└──────────────┬───────────────────────┘
               │
    ┌──────────┼──────────┐
    ↓          ↓          ↓
┌────────┐ ┌────────┐ ┌──────────┐
│Supabase│ │ Gemini │ │   MCP    │
│  - BD  │ │   AI   │ │  Server  │
│Storage │ │Embeddi │ └──────────┘
└────────┘ └────────┘
```

---

## ⚙️ Instalación

### Requisitos Previos
```bash
node --version  # v18.x o superior
npm --version   # v9.x o superior
```

### Paso 1: Clonar o Descargar
```bash
cd proyecto_final_b
```

### Paso 2: Instalar Dependencias

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

---

## 🔧 Configuración

### 1. Crear Proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Copia las credenciales:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY` (para frontend)
   - `SUPABASE_SERVICE_ROLE_KEY` (para backend)

### 2. Obtener API Key de Google AI

1. Ve a [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Crea una API key
3. Copia `GOOGLE_AI_API_KEY`

### 3. Configurar Variables de Entorno

**Backend** - `backend/.env`:
```env
PORT=5000
NODE_ENV=development

SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key

GOOGLE_AI_API_KEY=tu_google_api_key

CHUNK_SIZE=500
CHUNK_OVERLAP=100
MAX_CHUNKS_RETRIEVED=5

MCP_SERVER_PORT=3001
MCP_ENABLED=true

ALLOWED_ORIGINS=http://localhost:3000
```

**Frontend** - `frontend/.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 4. Ejecutar Script de Base de Datos

1. Supabase Dashboard → SQL Editor
2. Copia contenido de `database/schema.sql`
3. Ejecuta (Run)

---

## 🚀 Desarrollo

### Ejecutar Backend
```bash
cd backend
npm run dev
```
→ `http://localhost:5000`

### Ejecutar Frontend
```bash
cd frontend
npm run dev
```
→ `http://localhost:3000`

### Probar API
```bash
# Health check
curl http://localhost:5000/api/health
```

---

## 📦 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel
```

### Backend (Railway / Render)
1. Conecta repositorio
2. Configura variables de entorno
3. Deploy automático

---

## 🛠️ Solución de Problemas

### Backend no arranca
```bash
# Verificar variables de entorno
cat backend/.env

# Reinstalar dependencias
cd backend
rm -rf node_modules
npm install
```

### Frontend no arranca
```bash
# Limpiar caché
cd frontend
rm -rf .next
npm run dev
```

### Puerto ocupado
```powershell
# Ver qué proceso usa el puerto
netstat -ano | findstr :3000

# Matar proceso
taskkill /PID <numero> /F
```

---

## 📚 Documentos Relacionados

- [Frontend](./FRONTEND.md) - Documentación del frontend
- [Backend](./BACKEND.md) - Documentación del backend
- [MCP](./MCP.md) - Configuración de MCP

---

**Desarrollado con ❤️ para el aprendizaje asistido por IA**
