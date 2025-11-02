# Backend - Plataforma RAG

Backend construido con **Node.js** y **Express** para la plataforma de estudio con IA.

## 🚀 Inicio Rápido

### Instalación
```bash
cd backend
npm install
```

### Configuración
```bash
cp .env.example .env
# Edita .env con tus credenciales
```

### Ejecutar
```bash
npm run dev
```

Servidor en: `http://localhost:5000`

## 📁 Estructura

```
backend/
├── src/
│   ├── config/          # Configuración
│   ├── controllers/     # Controladores
│   ├── routes/          # Rutas de API
│   ├── services/        # Lógica de negocio
│   │   ├── supabase/   # Supabase
│   │   ├── gemini/     # Gemini AI
│   │   ├── rag/        # Pipeline RAG
│   │   └── mcp/        # MCP Server
│   ├── middleware/      # Middleware
│   ├── utils/           # Utilidades
│   └── server.js        # Punto de entrada
├── uploads/             # PDFs temporales
└── package.json
```

## 🔑 Variables de Entorno

Ver `.env.example` para la lista completa.

Variables críticas:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GOOGLE_AI_API_KEY`

## 📚 Más Información

Ver [documentación completa](../docs/BACKEND.md)
