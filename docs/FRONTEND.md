# 🎨 Documentación Frontend

Frontend construido con **Next.js 14** (App Router), **React** y **Tailwind CSS**.

---

## 📁 Estructura

```
frontend/
├── app/
│   ├── (auth)/             # Rutas públicas (login, register)
│   ├── (dashboard)/        # Rutas protegidas (cursos, chat)
│   ├── layout.jsx          # Layout raíz
│   ├── page.jsx            # Página de inicio
│   └── globals.css         # Estilos globales + Tailwind
├── components/
│   ├── ui/                 # Componentes base (Button, Input, etc.)
│   ├── layout/             # Navbar, Sidebar
│   ├── courses/            # Componentes de cursos
│   ├── documents/          # Componentes de documentos
│   └── chat/               # Componentes de chat
├── lib/
│   ├── supabase.js         # Cliente Supabase
│   ├── api.js              # Cliente HTTP para backend
│   └── utils.js            # Funciones auxiliares
├── hooks/                  # Custom hooks
└── public/                 # Archivos estáticos
```

---

## 🚀 Comandos

```bash
npm run dev      # Desarrollo
npm run build    # Producción
npm start        # Servidor producción
npm run lint     # Linter
```

---

## 🔑 Variables de Entorno

Archivo: `frontend/.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
NEXT_PUBLIC_API_URL=http://localhost:5000
```

⚠️ **IMPORTANTE:** Solo variables con `NEXT_PUBLIC_` son visibles en el navegador.

---

## 📦 Dependencias Principales

```json
{
  "next": "^14.2.0",
  "react": "^18.3.0",
  "@supabase/supabase-js": "^2.45.0",
  "axios": "^1.7.0",
  "tailwindcss": "^3.4.0"
}
```

---

## 🎨 Rutas Principales

| Ruta | Descripción | Protegida |
|------|-------------|-----------|
| `/` | Página de inicio | No |
| `/login` | Iniciar sesión | No |
| `/register` | Registro | No |
| `/dashboard` | Dashboard principal | Sí |
| `/courses` | Lista de cursos | Sí |
| `/documents` | Documentos | Sí |
| `/chat` | Chat con IA | Sí |

---

## 🧩 Componentes Principales

### Layout Components
- **Navbar.jsx** - Barra de navegación
- **Sidebar.jsx** - Menú lateral

### UI Components
- **Button.jsx** - Botones reutilizables
- **Input.jsx** - Inputs de formulario
- **Card.jsx** - Tarjetas
- **Modal.jsx** - Modales/Diálogos

### Feature Components
- **CourseCard.jsx** - Tarjeta de curso
- **DocumentUpload.jsx** - Subida de PDF
- **ChatInterface.jsx** - Interfaz de chat
- **ChatMessage.jsx** - Mensaje individual

---

## 🔐 Autenticación

Usa Supabase Auth:

```javascript
import { supabase } from '@/lib/supabase';

// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password'
});

// Logout
await supabase.auth.signOut();

// Usuario actual
const { data: { user } } = await supabase.auth.getUser();
```

---

## 🎨 Estilos con Tailwind

```jsx
// Ejemplo de componente con Tailwind
export default function Button({ children, onClick }) {
  return (
    <button 
      onClick={onClick}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
    >
      {children}
    </button>
  );
}
```

---

## 📡 Llamadas al Backend

```javascript
import api from '@/lib/api';

// GET
const response = await api.get('/api/courses');
const courses = response.data;

// POST
const newCourse = await api.post('/api/courses', {
  course_name: 'Mi Curso',
  description: 'Descripción'
});

// PUT
await api.put(`/api/courses/${id}`, { course_name: 'Nuevo Nombre' });

// DELETE
await api.delete(`/api/courses/${id}`);
```

---

## 🐛 Debugging

```bash
# Ver logs en consola del navegador
console.log('Debug:', data);

# Ver errores de Next.js
npm run dev
# Revisar terminal
```

---

## ✅ Checklist de Desarrollo

- [ ] Instalar dependencias (`npm install`)
- [ ] Configurar `.env.local`
- [ ] Ejecutar backend primero
- [ ] Ejecutar frontend (`npm run dev`)
- [ ] Probar en `http://localhost:3000`

---

**Ver más:** [Backend](./BACKEND.md) | [MCP](./MCP.md) | [Documentación General](./README.md)
