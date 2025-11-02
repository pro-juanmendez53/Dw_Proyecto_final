# 🎨 Documentación del Frontend - Sistema RAG Platform

> **Autor:** Arquitecto de Software & Analista de Sistemas  
> **Fecha:** Noviembre 2025  
> **Versión:** 1.0

---

## 📑 Índice

1. [Introducción](#introducción)
2. [Arquitectura del Frontend](#arquitectura-del-frontend)
3. [Estructura de Carpetas](#estructura-de-carpetas)
4. [Sistema de Rutas](#sistema-de-rutas)
5. [Componentes Principales](#componentes-principales)
6. [Gestión de Estado](#gestión-de-estado)
7. [Autenticación y Contexto](#autenticación-y-contexto)
8. [Flujos de Usuario](#flujos-de-usuario)
9. [Diseño UI/UX](#diseño-uiux)
10. [Integración con Backend](#integración-con-backend)
11. [Optimizaciones y Performance](#optimizaciones-y-performance)
12. [Mejores Prácticas](#mejores-prácticas)

---

## 🎯 Introducción

### ¿Qué es el Frontend?

El frontend es la **cara visible** del sistema. Es lo que el usuario ve e interactúa directamente. Sus responsabilidades principales son:

1. **Interfaz de Usuario:** Mostrar información de forma clara y atractiva
2. **Interacción:** Capturar acciones del usuario (clicks, inputs, uploads)
3. **Comunicación:** Enviar peticiones al backend y mostrar respuestas
4. **Validación:** Verificar datos antes de enviarlos al servidor
5. **Experiencia:** Proporcionar feedback visual (loading, errores, éxitos)

**Analogía simple:** El frontend es como el mostrador y el área de atención al cliente de una tienda. Es donde el cliente (usuario) interactúa con el sistema, mientras el backend es el almacén y la cocina que procesan todo por detrás.

### Stack Tecnológico

```
┌─────────────────────────────────────────┐
│          FRONTEND STACK                  │
├─────────────────────────────────────────┤
│ • Next.js 14         (Framework React)  │
│ • React 18           (Biblioteca UI)    │
│ • TailwindCSS        (Estilos)          │
│ • Supabase JS        (Auth + DB)        │
│ • Axios              (HTTP Client)      │
│ • React Hooks        (Estado local)     │
│ • Context API        (Estado global)    │
└─────────────────────────────────────────┘
```

**¿Por qué Next.js?**
- ✅ Renderizado del lado del servidor (SSR)
- ✅ Rutas basadas en archivos (automáticas)
- ✅ Optimización de imágenes
- ✅ Performance superior
- ✅ SEO-friendly

**¿Por qué TailwindCSS?**
- ✅ Estilos utilitarios (rápido desarrollo)
- ✅ Diseño responsive automático
- ✅ Sin CSS custom extenso
- ✅ Tamaño final optimizado

---

## 🏗️ Arquitectura del Frontend

### Patrón de Arquitectura: **Component-Based + Context API**

```
┌─────────────────────────────────────────────────────────┐
│                   ARQUITECTURA FRONTEND                  │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────────────────────────────────────┐         │
│  │         NAVEGADOR (Browser)                │         │
│  │  • DOM (Document Object Model)             │         │
│  │  • LocalStorage (Persistencia)             │         │
│  └────────────────┬───────────────────────────┘         │
│                   │                                      │
│                   ▼                                      │
│  ┌─────────────────────────────────────────────┐        │
│  │         NEXT.JS APP ROUTER                  │        │
│  │  • /app/page.js (Home)                      │        │
│  │  • /app/dashboard/page.js                   │        │
│  │  • /app/courses/[id]/...                    │        │
│  └────────────────┬────────────────────────────┘        │
│                   │                                      │
│                   ▼                                      │
│  ┌─────────────────────────────────────────────┐        │
│  │        CONTEXTS (Estado Global)             │        │
│  │  • AuthContext (Usuario autenticado)        │        │
│  └────────────────┬────────────────────────────┘        │
│                   │                                      │
│                   ▼                                      │
│  ┌─────────────────────────────────────────────┐        │
│  │         PAGES (Páginas)                     │        │
│  │  • Login/Register                           │        │
│  │  • Dashboard                                │        │
│  │  • Course Detail                            │        │
│  │  • Chat                                     │        │
│  └────────────────┬────────────────────────────┘        │
│                   │                                      │
│                   ▼                                      │
│  ┌─────────────────────────────────────────────┐        │
│  │      COMPONENTS (Componentes)               │        │
│  │  • Navbar                                   │        │
│  │  • CourseCard                               │        │
│  │  • DocumentCard                             │        │
│  │  • ChatMessage                              │        │
│  │  • ChatInput                                │        │
│  └────────────────┬────────────────────────────┘        │
│                   │                                      │
│                   ▼                                      │
│  ┌─────────────────────────────────────────────┐        │
│  │         API CLIENT (lib/api.js)             │        │
│  │  • Axios configurado                        │        │
│  │  • Interceptors (agregar JWT)               │        │
│  │  • Manejo de errores                        │        │
│  └────────────────┬────────────────────────────┘        │
│                   │                                      │
│                   ▼                                      │
│  ┌─────────────────────────────────────────────┐        │
│  │         BACKEND API                         │        │
│  │  • http://localhost:5000/api/*              │        │
│  └─────────────────────────────────────────────┘        │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Flujo de una Interacción Típica

**Ejemplo:** Usuario crea un curso

```
1. Usuario hace clic en "Crear Curso" (Componente: Button)
                ↓
2. Abre modal con formulario (Componente: CreateCourseModal)
                ↓
3. Usuario llena nombre y descripción (Componente: Input)
                ↓
4. Click en "Guardar" → Validación en el cliente
                ↓
5. Estado local: setIsLoading(true) (Hook: useState)
                ↓
6. API call: api.post('/api/courses', data) (lib/api.js)
                ↓
7. Backend procesa y responde: {success: true, data: {...}}
                ↓
8. Cliente recibe respuesta exitosa
                ↓
9. Actualiza lista de cursos (Estado local)
                ↓
10. Muestra notificación de éxito (Componente: Toast)
                ↓
11. setIsLoading(false) → Cierra modal
                ↓
12. Usuario ve el nuevo curso en el dashboard
```

---

## 📂 Estructura de Carpetas

```
frontend/
│
├── app/                          # Páginas (Next.js App Router)
│   ├── page.jsx                 # Home/Landing (/)
│   ├── login/
│   │   └── page.jsx            # Página de login (/login)
│   ├── register/
│   │   └── page.jsx            # Página de registro (/register)
│   ├── dashboard/
│   │   └── page.jsx            # Dashboard principal (/dashboard)
│   ├── courses/
│   │   ├── page.jsx            # Lista de cursos (/courses)
│   │   └── [id]/               # Rutas dinámicas
│   │       ├── page.jsx        # Detalle del curso (/courses/123)
│   │       ├── documents/
│   │       │   └── page.jsx    # Documentos (/courses/123/documents)
│   │       └── chat/
│   │           └── page.jsx    # Chat RAG (/courses/123/chat)
│   │
│   ├── layout.jsx              # Layout principal (envuelve todo)
│   └── globals.css             # Estilos globales + TailwindCSS
│
├── components/                   # Componentes reutilizables
│   ├── Navbar.jsx              # Barra de navegación
│   ├── CourseCard.jsx          # Tarjeta de curso
│   ├── DocumentCard.jsx        # Tarjeta de documento
│   ├── ChatMessage.jsx         # Mensaje individual del chat
│   ├── ChatInput.jsx           # Input para enviar mensajes
│   ├── FileUpload.jsx          # Componente de subida de archivos
│   ├── LoadingSpinner.jsx      # Indicador de carga
│   └── Modal.jsx               # Modal reutilizable
│
├── contexts/                     # Contextos de React (estado global)
│   └── AuthContext.jsx         # Contexto de autenticación
│
├── hooks/                        # Custom Hooks
│   ├── useAuth.js              # Hook para autenticación
│   └── useDebounce.js          # Hook para debounce de inputs
│
├── lib/                          # Utilidades y configuraciones
│   ├── api.js                  # Cliente Axios configurado
│   └── supabase.js             # Cliente Supabase
│
├── public/                       # Archivos estáticos
│   ├── logo.svg
│   └── favicon.ico
│
├── .env.local                    # Variables de entorno (NO en git)
├── .env.example                  # Plantilla de variables
├── next.config.js                # Configuración de Next.js
├── tailwind.config.js            # Configuración de Tailwind
├── package.json                  # Dependencias
└── jsconfig.json                 # Alias de imports (@/components/...)
```

### Convenciones de Nombres

| Tipo | Convención | Ejemplo |
|------|-----------|---------|
| **Componentes** | PascalCase | `CourseCard.jsx` |
| **Páginas** | lowercase | `page.jsx` |
| **Contextos** | PascalCase + Context | `AuthContext.jsx` |
| **Hooks** | camelCase + use | `useAuth.js` |
| **Utilidades** | camelCase | `api.js` |
| **Constantes** | UPPER_SNAKE_CASE | `API_BASE_URL` |

---

## 🛣️ Sistema de Rutas

Next.js usa **rutas basadas en archivos**. La estructura de carpetas define automáticamente las URLs.

### Mapa de Rutas

| Ruta | Archivo | Descripción | Requiere Auth |
|------|---------|-------------|---------------|
| `/` | `app/page.jsx` | Landing/Home | ❌ |
| `/login` | `app/login/page.jsx` | Iniciar sesión | ❌ |
| `/register` | `app/register/page.jsx` | Crear cuenta | ❌ |
| `/dashboard` | `app/dashboard/page.jsx` | Panel principal | ✅ |
| `/courses` | `app/courses/page.jsx` | Lista de cursos | ✅ |
| `/courses/:id` | `app/courses/[id]/page.jsx` | Detalle del curso | ✅ |
| `/courses/:id/documents` | `app/courses/[id]/documents/page.jsx` | Documentos del curso | ✅ |
| `/courses/:id/chat` | `app/courses/[id]/chat/page.jsx` | Chat RAG | ✅ |

### Protección de Rutas

**Cada página protegida verifica autenticación:**

```javascript
// app/dashboard/page.jsx
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      // Usuario no autenticado → Redirigir al login
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return null; // Mientras redirige
  }

  return (
    <div>
      {/* Contenido del dashboard */}
    </div>
  );
}
```

### Navegación Programática

```javascript
import { useRouter } from 'next/navigation';

function MyComponent() {
  const router = useRouter();

  const handleClick = () => {
    // Navegar a otra página
    router.push('/courses');
    
    // Navegar con parámetros
    router.push(`/courses/${courseId}/chat`);
    
    // Reemplazar historial (no permite volver atrás)
    router.replace('/login');
    
    // Volver atrás
    router.back();
  };
}
```

---

## 🧩 Componentes Principales

### 1. Navbar (`components/Navbar.jsx`)

**Propósito:** Barra de navegación superior presente en todas las páginas.

**Características:**
- Logo del sitio
- Enlaces de navegación
- Información del usuario autenticado
- Botón de logout

**Estructura:**

```javascript
export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <span className="text-2xl font-bold text-blue-600">📚 RAG Platform</span>
        </div>

        {/* Enlaces */}
        {user && (
          <div className="flex items-center space-x-6">
            <Link href="/dashboard" className="hover:text-blue-600">
              Dashboard
            </Link>
            <Link href="/courses" className="hover:text-blue-600">
              Mis Cursos
            </Link>
          </div>
        )}

        {/* Usuario */}
        {user && (
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">{user.email}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Cerrar Sesión
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
```

**Estilos TailwindCSS:**
- `bg-white`: Fondo blanco
- `shadow-sm`: Sombra suave
- `max-w-7xl mx-auto`: Centrado con ancho máximo
- `flex justify-between`: Flexbox con espacio entre elementos
- `hover:text-blue-600`: Color al pasar el mouse

---

### 2. CourseCard (`components/CourseCard.jsx`)

**Propósito:** Tarjeta que muestra información resumida de un curso.

**Props:**
```javascript
{
  course: {
    id: "uuid",
    course_name: "Cálculo Diferencial",
    description: "Material del curso",
    created_at: "2025-11-01T10:00:00Z",
    document_count: 5
  },
  onDelete: (courseId) => {...}
}
```

**Estructura:**

```javascript
export default function CourseCard({ course, onDelete }) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/courses/${course.id}`);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation(); // Evitar que abra el curso
    if (confirm('¿Eliminar este curso?')) {
      onDelete(course.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg cursor-pointer transition-shadow"
    >
      {/* Encabezado */}
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-xl font-bold text-gray-800">
          {course.course_name}
        </h3>
        <button
          onClick={handleDeleteClick}
          className="text-red-500 hover:text-red-700"
        >
          🗑️
        </button>
      </div>

      {/* Descripción */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
        {course.description || 'Sin descripción'}
      </p>

      {/* Footer */}
      <div className="flex justify-between items-center text-sm text-gray-500">
        <span>📄 {course.document_count} documentos</span>
        <span>
          {new Date(course.created_at).toLocaleDateString('es-ES')}
        </span>
      </div>
    </div>
  );
}
```

**Diseño Visual:**

```
┌─────────────────────────────────────┐
│ Cálculo Diferencial           🗑️   │
│                                     │
│ Material completo del curso de     │
│ cálculo diferencial...             │
│                                     │
│ 📄 5 documentos      01/11/2025    │
└─────────────────────────────────────┘
```

---

### 3. DocumentCard (`components/DocumentCard.jsx`)

**Propósito:** Tarjeta que muestra información de un documento subido.

**Estados visuales:**
- `processing`: Amarillo, icono de reloj ⏳
- `completed`: Verde, icono de check ✅
- `failed`: Rojo, icono de error ❌

**Estructura:**

```javascript
export default function DocumentCard({ document, onDelete, onRetry }) {
  const getStatusColor = () => {
    switch (document.processing_status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = () => {
    switch (document.processing_status) {
      case 'completed': return '✅ Completado';
      case 'processing': return '⏳ Procesando...';
      case 'failed': return '❌ Error';
      default: return '❓ Desconocido';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      {/* Nombre del archivo */}
      <div className="flex items-center space-x-2 mb-2">
        <span className="text-2xl">📄</span>
        <h4 className="font-semibold text-gray-800 truncate">
          {document.file_name}
        </h4>
      </div>

      {/* Estado */}
      <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor()}`}>
        {getStatusText()}
      </div>

      {/* Metadata */}
      <div className="mt-3 space-y-1 text-sm text-gray-600">
        <div>📊 Páginas: {document.page_count || 'N/A'}</div>
        <div>💾 Tamaño: {(document.file_size / 1024).toFixed(2)} KB</div>
        {document.processing_status === 'completed' && (
          <div>🧩 Chunks: {document.chunk_count}</div>
        )}
      </div>

      {/* Acciones */}
      <div className="mt-4 flex space-x-2">
        {document.processing_status === 'failed' && (
          <button
            onClick={() => onRetry(document.id)}
            className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
          >
            🔄 Reintentar
          </button>
        )}
        <button
          onClick={() => onDelete(document.id)}
          className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
        >
          🗑️ Eliminar
        </button>
      </div>
    </div>
  );
}
```

---

### 4. ChatMessage (`components/ChatMessage.jsx`)

**Propósito:** Mostrar un mensaje individual en el chat (usuario o IA).

**Props:**
```javascript
{
  message: {
    id: "msg-uuid",
    role: "user" | "assistant",
    content: "Texto del mensaje",
    sources: [...]  // Solo en mensajes de IA
  },
  isUser: true | false
}
```

**Estructura:**

```javascript
export default function ChatMessage({ message, isUser }) {
  if (isUser) {
    // Mensaje del usuario (derecha, azul)
    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-[70%] bg-blue-500 text-white rounded-lg px-4 py-3 shadow-sm">
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          <span className="text-xs text-blue-100 mt-1 block">
            {new Date(message.created_at).toLocaleTimeString('es-ES')}
          </span>
        </div>
      </div>
    );
  }

  // Mensaje de la IA (izquierda, gris)
  return (
    <div className="flex justify-start mb-4">
      <div className="max-w-[80%] bg-gray-100 rounded-lg px-4 py-3 shadow-sm">
        {/* Badge AI */}
        <div className="flex items-start gap-2 mb-2">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-bold">AI</span>
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-800 whitespace-pre-wrap">
              {message.content}
            </p>
          </div>
        </div>

        {/* Fuentes consultadas */}
        {message.sources && message.sources.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-600 mb-2">
              📚 Fuentes consultadas ({message.sources.length}):
            </p>
            <div className="space-y-1">
              {message.sources.slice(0, 3).map((source, idx) => (
                <div key={idx} className="text-xs text-gray-600 bg-white rounded px-2 py-1">
                  <span className="font-medium">{source.document_title}</span>
                  {source.similarity && (
                    <span className="ml-2 text-gray-500">
                      (Relevancia: {source.similarity}%)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <span className="text-xs text-gray-500 mt-2 block">
          {new Date(message.created_at).toLocaleTimeString('es-ES')}
        </span>
      </div>
    </div>
  );
}
```

**Diseño Visual:**

```
Usuario (derecha):
                        ┌────────────────────┐
                        │ ¿Qué es derivada?  │
                        │ 14:30              │
                        └────────────────────┘

IA (izquierda):
┌─────────────────────────────────────────┐
│ AI  Según los documentos, una derivada  │
│     es la tasa de cambio...             │
│                                         │
│ 📚 Fuentes consultadas (2):            │
│ • Cálculo I (87%)                       │
│ • Ejercicios (65%)                      │
│ 14:30                                   │
└─────────────────────────────────────────┘
```

---

### 5. ChatInput (`components/ChatInput.jsx`)

**Propósito:** Input para que el usuario escriba y envíe mensajes.

**Características:**
- Auto-resize del textarea
- Envío con Enter (Shift+Enter para nueva línea)
- Deshabilitar mientras está cargando

**Estructura:**

```javascript
export default function ChatInput({ onSendMessage, isLoading }) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize del textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [message]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim());
      setMessage(''); // Limpiar input
    }
  };

  const handleKeyDown = (e) => {
    // Enter sin Shift → Enviar
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
    // Shift+Enter → Nueva línea (comportamiento default)
  };

  return (
    <form onSubmit={handleSubmit} className="border-t bg-white p-4">
      <div className="flex items-end space-x-2">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe tu pregunta..."
          disabled={isLoading}
          className="flex-1 resize-none rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          rows="1"
          maxLength="2000"
        />
        <button
          type="submit"
          disabled={!message.trim() || isLoading}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? '⏳' : '📤 Enviar'}
        </button>
      </div>
      <div className="text-xs text-gray-500 mt-2">
        Presiona Enter para enviar • Shift+Enter para nueva línea
      </div>
    </form>
  );
}
```

---

### 6. FileUpload (`components/FileUpload.jsx`)

**Propósito:** Componente para subir archivos (PDF, DOCX, TXT).

**Características:**
- Drag & drop
- Validación de tipo y tamaño
- Preview del archivo seleccionado
- Barra de progreso

**Estructura:**

```javascript
export default function FileUpload({ courseId, onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);

  const ALLOWED_TYPES = ['application/pdf', 'text/plain', 
                         'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    setError(null);

    if (!selectedFile) return;

    // Validar tipo
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError('Tipo de archivo no permitido. Solo PDF, TXT o DOCX.');
      return;
    }

    // Validar tamaño
    if (selectedFile.size > MAX_SIZE) {
      setError('El archivo es muy grande. Máximo 10MB.');
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('course_id', courseId);

      const response = await api.post('/api/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      });

      // Éxito
      onUploadSuccess(response.data.data);
      setFile(null);
      setUploadProgress(0);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Error al subir archivo');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Subir Documento</h3>

      {/* Área de drop */}
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors"
        onDrop={(e) => {
          e.preventDefault();
          validateAndSetFile(e.dataTransfer.files[0]);
        }}
        onDragOver={(e) => e.preventDefault()}
      >
        <input
          type="file"
          accept=".pdf,.txt,.docx"
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="text-6xl mb-2">📁</div>
          <p className="text-gray-600">
            Arrastra un archivo o <span className="text-blue-500">haz clic para seleccionar</span>
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Formatos: PDF, TXT, DOCX (máx. 10MB)
          </p>
        </label>
      </div>

      {/* Archivo seleccionado */}
      {file && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">📄</span>
              <div>
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-gray-600">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={() => setFile(null)}
              className="text-red-500 hover:text-red-700"
            >
              ✖️
            </button>
          </div>

          {/* Barra de progreso */}
          {isUploading && (
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-1 text-center">
                {uploadProgress}%
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Botón subir */}
      <button
        onClick={handleUpload}
        disabled={!file || isUploading}
        className="mt-4 w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {isUploading ? '⏳ Subiendo...' : '📤 Subir Documento'}
      </button>
    </div>
  );
}
```

---

## 🔐 Autenticación y Contexto

### AuthContext (`contexts/AuthContext.jsx`)

**Propósito:** Proporcionar el estado de autenticación globalmente en toda la aplicación.

**Estado compartido:**
- `user`: Objeto del usuario autenticado (o null)
- `loading`: Boolean indicando si está cargando
- `login(email, password)`: Función para iniciar sesión
- `register(email, password)`: Función para registrarse
- `logout()`: Función para cerrar sesión

**Implementación:**

```javascript
'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cargar usuario al montar
  useEffect(() => {
    // Verificar sesión actual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Escuchar cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Login
  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    return data;
  };

  // Register
  const register = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) throw error;
    return data;
  };

  // Logout
  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook para usar el contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
```

**Uso en layout principal:**

```javascript
// app/layout.jsx
import { AuthProvider } from '@/contexts/AuthContext';

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
```

**Uso en componentes:**

```javascript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, login, logout } = useAuth();

  if (!user) {
    return <div>No autenticado</div>;
  }

  return (
    <div>
      <p>Bienvenido, {user.email}</p>
      <button onClick={logout}>Cerrar sesión</button>
    </div>
  );
}
```

---

## 📡 Integración con Backend

### Cliente API (`lib/api.js`)

**Propósito:** Cliente Axios configurado con interceptors para agregar JWT automáticamente.

```javascript
import axios from 'axios';
import { supabase } from './supabase';

// Crear instancia de Axios
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor de REQUEST: Agregar JWT token
api.interceptors.request.use(
  async (config) => {
    // Obtener sesión actual de Supabase
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de RESPONSE: Manejar errores globales
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    // Error 401: Token expirado o inválido
    if (error.response?.status === 401) {
      // Limpiar sesión local
      await supabase.auth.signOut();
      
      // Redirigir al login
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
```

**Uso en componentes:**

```javascript
import api from '@/lib/api';

async function fetchCourses() {
  try {
    const response = await api.get('/api/courses');
    console.log(response.data.data); // Lista de cursos
  } catch (error) {
    console.error('Error:', error.response?.data?.message);
  }
}

async function createCourse(courseData) {
  try {
    const response = await api.post('/api/courses', courseData);
    console.log('Curso creado:', response.data.data);
  } catch (error) {
    console.error('Error:', error);
  }
}
```

---

## 🎨 Diseño UI/UX

### Paleta de Colores

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',  // Azul principal
          600: '#2563eb',
          700: '#1d4ed8'
        },
        secondary: {
          500: '#8b5cf6',  // Púrpura (IA)
          600: '#7c3aed'
        },
        success: '#10b981',  // Verde
        warning: '#f59e0b',  // Amarillo
        error: '#ef4444'     // Rojo
      }
    }
  }
}
```

### Componentes de Estado

**Loading Spinner:**

```javascript
export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
```

**Toast/Notificación:**

```javascript
export default function Toast({ message, type = 'success', onClose }) {
  const colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500'
  };

  useEffect(() => {
    const timer = setTimeout(onClose, 3000); // Auto-cerrar en 3s
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-in`}>
      <div className="flex items-center space-x-2">
        <span>{type === 'success' ? '✅' : type === 'error' ? '❌' : '⚠️'}</span>
        <span>{message}</span>
        <button onClick={onClose} className="ml-4 text-white">✖️</button>
      </div>
    </div>
  );
}
```

### Diseño Responsive

**Breakpoints de TailwindCSS:**

```
sm:  640px   (móvil horizontal)
md:  768px   (tablet)
lg:  1024px  (laptop)
xl:  1280px  (desktop)
2xl: 1536px  (pantallas grandes)
```

**Ejemplo de diseño adaptable:**

```javascript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* En móvil: 1 columna */}
  {/* En tablet: 2 columnas */}
  {/* En laptop+: 3 columnas */}
  {courses.map(course => (
    <CourseCard key={course.id} course={course} />
  ))}
</div>
```

---

## 🚀 Optimizaciones y Performance

### 1. Lazy Loading de Componentes

```javascript
import dynamic from 'next/dynamic';

// Cargar componente solo cuando se necesite
const HeavyComponent = dynamic(() => import('@/components/HeavyComponent'), {
  loading: () => <LoadingSpinner />,
  ssr: false // No renderizar en servidor
});
```

### 2. Memoización con useMemo y useCallback

```javascript
import { useMemo, useCallback } from 'react';

function CourseList({ courses, onDelete }) {
  // Memorizar cálculos costosos
  const totalDocuments = useMemo(() => {
    return courses.reduce((sum, course) => sum + course.document_count, 0);
  }, [courses]);

  // Memorizar funciones para evitar re-renders
  const handleDelete = useCallback((courseId) => {
    onDelete(courseId);
  }, [onDelete]);

  return (
    <div>
      <p>Total de documentos: {totalDocuments}</p>
      {courses.map(course => (
        <CourseCard key={course.id} course={course} onDelete={handleDelete} />
      ))}
    </div>
  );
}
```

### 3. Debounce en Búsquedas

```javascript
// hooks/useDebounce.js
import { useState, useEffect } from 'react';

export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// Uso en componente de búsqueda
function SearchInput({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedSearchTerm) {
      onSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  return (
    <input
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="Buscar..."
    />
  );
}
```

### 4. Paginación de Datos

```javascript
function CourseList() {
  const [courses, setCourses] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const ITEMS_PER_PAGE = 10;

  const loadMore = async () => {
    const response = await api.get(`/api/courses?page=${page}&limit=${ITEMS_PER_PAGE}`);
    const newCourses = response.data.data;
    
    setCourses(prev => [...prev, ...newCourses]);
    setHasMore(newCourses.length === ITEMS_PER_PAGE);
    setPage(prev => prev + 1);
  };

  return (
    <div>
      {courses.map(course => <CourseCard key={course.id} course={course} />)}
      {hasMore && (
        <button onClick={loadMore}>Cargar más</button>
      )}
    </div>
  );
}
```

---

## 📋 Flujos de Usuario Completos

### Flujo 1: Registro y Primer Uso

```
1. Usuario visita / (landing)
   ↓
2. Click en "Registrarse"
   ↓
3. Llena formulario (email, password)
   ↓
4. Sistema valida:
   • Email formato correcto
   • Password mínimo 6 caracteres
   ↓
5. POST /api/auth/register
   ↓
6. Supabase crea usuario y envía email de verificación
   ↓
7. Usuario verifica email
   ↓
8. Redirige a /dashboard
   ↓
9. Dashboard muestra mensaje: "Bienvenido! Crea tu primer curso"
   ↓
10. Usuario crea curso
    ↓
11. Sube primer documento
    ↓
12. Espera procesamiento (10-20s)
    ↓
13. Navega a /courses/:id/chat
    ↓
14. Hace primera pregunta
    ↓
15. Recibe respuesta con fuentes
```

### Flujo 2: Consulta RAG Diaria

```
1. Usuario inicia sesión (/login)
   ↓
2. AuthContext recupera sesión de localStorage
   ↓
3. Redirige a /dashboard
   ↓
4. Dashboard carga lista de cursos desde API
   ↓
5. Usuario selecciona curso "Cálculo"
   ↓
6. Navega a /courses/:id
   ↓
7. Ve lista de documentos (5 PDFs)
   ↓
8. Click en "Chat"
   ↓
9. /courses/:id/chat carga historial previo
   ↓
10. Usuario ve conversaciones anteriores
    ↓
11. Escribe nueva pregunta: "¿Qué es la regla de la cadena?"
    ↓
12. ChatInput envía mensaje
    ↓
13. API busca chunks similares
    ↓
14. Gemini genera respuesta
    ↓
15. ChatMessage muestra respuesta + fuentes
    ↓
16. Usuario hace pregunta de seguimiento
    ↓
17. Sistema mantiene contexto de conversación
```

---

## ✅ Mejores Prácticas

### 1. Separación de Preocupaciones

✅ **Bueno:**
```javascript
// Lógica de API en un servicio
const courseService = {
  async getAll() {
    return api.get('/api/courses');
  },
  async create(data) {
    return api.post('/api/courses', data);
  }
};

// Componente solo se enfoca en UI
function CourseList() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    courseService.getAll().then(res => setCourses(res.data.data));
  }, []);

  return <div>{/* UI */}</div>;
}
```

❌ **Malo:**
```javascript
function CourseList() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    // Lógica de API mezclada con componente
    fetch('http://localhost:5000/api/courses', {
      headers: { Authorization: 'Bearer ...' }
    })
    .then(res => res.json())
    .then(data => setCourses(data.data));
  }, []);
}
```

### 2. Manejo de Errores

✅ **Bueno:**
```javascript
async function handleSubmit() {
  try {
    setIsLoading(true);
    setError(null);
    
    const response = await api.post('/api/courses', courseData);
    
    // Éxito
    showToast('Curso creado exitosamente', 'success');
    router.push('/courses');
    
  } catch (error) {
    const message = error.response?.data?.message || 'Error desconocido';
    setError(message);
    showToast(message, 'error');
    
  } finally {
    setIsLoading(false);
  }
}
```

### 3. Validación del Cliente

```javascript
function validateCourseForm(data) {
  const errors = {};

  if (!data.course_name?.trim()) {
    errors.course_name = 'El nombre es requerido';
  } else if (data.course_name.length < 3) {
    errors.course_name = 'Mínimo 3 caracteres';
  }

  if (data.description && data.description.length > 500) {
    errors.description = 'Máximo 500 caracteres';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
```

### 4. Accesibilidad

```javascript
// Labels para screen readers
<input
  id="email"
  type="email"
  aria-label="Correo electrónico"
  aria-required="true"
/>

// Botones con texto descriptivo
<button aria-label="Eliminar curso" onClick={handleDelete}>
  🗑️
</button>

// Focus visible
<button className="focus:outline-none focus:ring-2 focus:ring-blue-500">
  Click aquí
</button>
```

---

## 🎓 Glosario Técnico Frontend

| Término | Definición |
|---------|------------|
| **Component** | Pieza reutilizable de UI (botón, tarjeta, formulario) |
| **Props** | Datos que se pasan a un componente |
| **State** | Datos que cambian y re-renderizan el componente |
| **Hook** | Función especial de React (useState, useEffect, etc.) |
| **Context** | Estado global compartido entre componentes |
| **Routing** | Sistema de navegación entre páginas |
| **SSR** | Server-Side Rendering (renderizado en servidor) |
| **CSR** | Client-Side Rendering (renderizado en cliente) |
| **API Client** | Módulo para comunicarse con el backend |
| **Middleware** | Función que intercepta peticiones |

---

## 📚 Documentación Relacionada

**Ver también:**
- `DATABASE.md` - Arquitectura de base de datos
- `BACKEND.md` - APIs y servicios del servidor
- `MCP.md` - Configuración de Supabase MCP

---

## 🚀 Próximas Mejoras

### Planificadas

1. **Dark Mode**
   - Toggle en Navbar
   - Persistir preferencia en localStorage

2. **Búsqueda Global**
   - Buscar en todos los cursos y documentos
   - Atajos de teclado (Ctrl+K)

3. **Notificaciones en Tiempo Real**
   - WebSockets para avisar cuando termina procesamiento
   - Badge de notificaciones en Navbar

4. **Exportar Conversaciones**
   - Descargar historial de chat como PDF
   - Compartir conversación con otros usuarios

5. **Modo Offline**
   - Service Workers para caché
   - Sincronizar cuando vuelve conexión

---

**Documento creado por:** Equipo de Arquitectura de Software  
**Última actualización:** Noviembre 2025  
**Versión del sistema:** 1.0  
**Estado:** Producción ✅

---
