# Frontend - Plataforma RAG

Frontend construido con **Next.js 14** (App Router) y **Tailwind CSS**.

## 🚀 Inicio Rápido

### Instalación
```bash
cd frontend
npm install
```

### Configuración
```bash
cp .env.example .env.local
# Edita .env.local con tus credenciales
```

### Ejecutar
```bash
npm run dev
```

Aplicación en: `http://localhost:3000`

## 📁 Estructura

```
frontend/
├── app/
│   ├── (auth)/          # Rutas de autenticación
│   ├── (dashboard)/     # Rutas protegidas
│   ├── layout.jsx       # Layout raíz
│   ├── page.jsx         # Página de inicio
│   └── globals.css      # Estilos globales
├── components/          # Componentes React
│   ├── ui/             # Componentes base
│   ├── layout/         # Layouts
│   ├── courses/        # Cursos
│   ├── documents/      # Documentos
│   └── chat/           # Chat
├── lib/                 # Utilidades
├── hooks/               # Custom hooks
└── public/              # Archivos estáticos
```

## 🔑 Variables de Entorno

Ver `.env.example` para la lista completa.

Variables necesarias:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_API_URL`

## 📚 Más Información

Ver [documentación completa](../docs/FRONTEND.md)
