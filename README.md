# 🎓 Plataforma de Estudio con IA y RAG

## 📋 Descripción

Plataforma web de aprendizaje asistido por IA que permite a los usuarios gestionar cursos, cargar documentos PDF y chatear con una IA sobre el contenido de sus documentos usando RAG (Retrieval-Augmented Generation).

---

## 🚀 Stack Tecnológico

### **Frontend**
- **Framework:** Next.js 14 (App Router)
- **Lenguaje:** JavaScript
- **Estilos:** Tailwind CSS
- **UI Components:** Custom + shadcn/ui
- **Iconos:** Lucide React

### **Backend**
- **Runtime:** Node.js
- **Framework:** Express
- **Lenguaje:** JavaScript

### **Base de Datos**
- **Plataforma:** Supabase
- **BD:** PostgreSQL + pgvector
- **Auth:** Supabase Auth
- **Storage:** Supabase Storage

### **Inteligencia Artificial**
- **Modelo de Chat:** Google Gemini 2.0 Flash
- **Embeddings:** Google text-embedding-004 (768 dimensiones)
- **RAG:** Pipeline personalizado

### **MCP**
- **Servidor:** Supabase MCP Server

---

## 📁 Estructura del Proyecto

```
proyecto_final_b/
├── frontend/          # Next.js (Frontend)
├── backend/           # Express (Backend + RAG)
├── database/          # Scripts SQL
├── docs/              # Documentación detallada
├── .gitignore
└── README.md
```

---

## 📚 Documentación

- **[Frontend](./docs/FRONTEND.md)** - Documentación completa del frontend
- **[Backend](./docs/BACKEND.md)** - Documentación completa del backend
- **[MCP](./docs/MCP.md)** - Documentación del Model Context Protocol
- **[General](./docs/README.md)** - Guía completa del proyecto

---

## ⚙️ Requisitos Previos

- **Node.js:** v18.x o superior (LTS recomendado)
- **npm:** v9.x o superior
- **Cuenta en Supabase:** [https://supabase.com](https://supabase.com)
- **API Key de Google AI:** [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

---

## 🔧 Instalación Rápida

### **1. Clonar el repositorio**
```bash
git clone <tu-repositorio>
cd proyecto_final_b
```

### **2. Instalar dependencias**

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

### **3. Configurar variables de entorno**

**Backend** - Copia `.env.example` a `.env`:
```bash
cd backend
cp .env.example .env
```

Edita `backend/.env` y completa:
```env
SUPABASE_URL=tu_supabase_url
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
GOOGLE_AI_API_KEY=tu_google_api_key
```

**Frontend** - Copia `.env.example` a `.env.local`:
```bash
cd frontend
cp .env.example .env.local
```

Edita `frontend/.env.local` y completa:
```env
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
```

### **4. Configurar Base de Datos**

1. Ve a tu proyecto en [Supabase](https://supabase.com/dashboard)
2. SQL Editor
3. Copia y pega el contenido de `database/schema.sql`
4. Ejecuta (Run)

### **5. Ejecutar en desarrollo**

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Servidor en: `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Aplicación en: `http://localhost:3000`

---

## 🧪 Probar la Aplicación

1. **Registro:** Ve a `http://localhost:3000/register`
2. **Login:** Inicia sesión
3. **Crear Curso:** Dashboard → Crear nuevo curso
4. **Subir PDF:** Selecciona un curso → Subir documento
5. **Chat con IA:** Ve a Chat → Pregunta sobre tus documentos

---

## 📖 Funcionalidades Principales

### ✅ **Gestión de Usuarios**
- Registro con email y contraseña
- Inicio de sesión
- Autenticación con Supabase Auth

### ✅ **Gestión de Cursos**
- Crear cursos personalizados
- Listar, editar y eliminar cursos
- Organización por usuario

### ✅ **Gestión de Documentos**
- Subir archivos PDF
- Procesamiento automático (extracción de texto)
- Almacenamiento en Supabase Storage

### ✅ **RAG (Retrieval-Augmented Generation)**
- División de documentos en chunks (500 caracteres)
- Generación de embeddings vectoriales (768D)
- Búsqueda semántica por similitud
- Indexación en base de datos vectorial (pgvector)

### ✅ **Chat Inteligente**
- Consultas sobre el contenido de documentos
- Respuestas contextualizadas con Gemini 2.0 Flash
- Historial de conversaciones
- Streaming de respuestas (opcional)

### ✅ **MCP (Model Context Protocol)**
- Integración con Supabase MCP Server
- Consultas seguras a la base de datos
- Herramientas para la IA

---

## 🔒 Seguridad

- ✅ **Row Level Security (RLS)** en todas las tablas
- ✅ **Variables de entorno** para secrets
- ✅ **Autenticación** en todas las rutas protegidas
- ✅ **CORS** configurado
- ✅ **Validación de inputs**
- ✅ **Service Role Key** solo en backend

---

## 🚀 Deployment

### **Frontend (Vercel)**
```bash
cd frontend
vercel
```

### **Backend (Railway / Render)**
1. Conecta tu repositorio
2. Configura variables de entorno
3. Deploy automático

---

## 📊 Configuración RAG

```env
CHUNK_SIZE=500           # Tamaño de cada chunk en caracteres
CHUNK_OVERLAP=100        # Superposición entre chunks
MAX_CHUNKS_RETRIEVED=5   # Chunks máximos para contexto
```

---

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto es de código abierto bajo licencia MIT.

---

## 👨‍💻 Autor

Desarrollado como proyecto final del Módulo 3

---

## 📞 Soporte

Para preguntas o problemas:
- Revisa la [documentación completa](./docs/README.md)
- Abre un issue en GitHub

---

## 🎯 Roadmap Futuro

- [ ] Soporte para más formatos (Word, TXT, Markdown)
- [ ] Modo multi-documento (chat sobre varios PDFs)
- [ ] Exportar conversaciones
- [ ] Compartir cursos entre usuarios
- [ ] Análisis de uso y estadísticas
- [ ] OCR para PDFs escaneados
- [ ] Modo oscuro

---

**¡Feliz aprendizaje con IA! 🚀📚**
