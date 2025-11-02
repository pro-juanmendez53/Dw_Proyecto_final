# 🔗 Documentación MCP (Model Context Protocol)

MCP permite que el modelo de IA (Gemini) consulte datos de la base de datos de forma controlada.

---

## 🎯 ¿Qué es MCP?

**Model Context Protocol** es un protocolo estándar que permite a los modelos de IA:
- Consultar bases de datos de forma segura
- Ejecutar funciones específicas (tools)
- Obtener contexto adicional sin exponer SQL directamente

---

## 🏗️ Arquitectura

```
┌─────────────────┐
│   Gemini AI     │
└────────┬────────┘
         │ MCP Protocol
         ↓
┌─────────────────┐
│   MCP Server    │
│  - getUserCourses()
│  - getCourseDocuments()
│  - searchChunks()
└────────┬────────┘
         │ SQL
         ↓
┌─────────────────┐
│   Supabase DB   │
└─────────────────┘
```

---

## 📦 Instalación

```bash
cd backend
npm install @modelcontextprotocol/server-supabase
```

---

## ⚙️ Configuración

### Variables de Entorno

```env
# backend/.env
MCP_SERVER_PORT=3001
MCP_ENABLED=true
```

---

## 🛠️ Implementación

### Archivo: `backend/src/services/mcp/mcpServer.js`

```javascript
import { SupabaseMCPServer } from '@modelcontextprotocol/server-supabase';
import { config } from '../../config/config.js';

// Inicializar MCP Server
export const mcpServer = new SupabaseMCPServer({
  supabaseUrl: config.supabase.url,
  supabaseKey: config.supabase.serviceRoleKey,
  port: config.mcp.port
});

// Definir herramientas (tools) disponibles para la IA
mcpServer.registerTool('getUserCourses', async ({ userId }) => {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('user_id', userId);
  
  return data;
});

mcpServer.registerTool('getCourseDocuments', async ({ courseId }) => {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('course_id', courseId);
  
  return data;
});

mcpServer.registerTool('searchSimilarChunks', async ({ embedding, userId, limit }) => {
  const { data, error } = await supabase.rpc('buscar_chunks_similares', {
    query_embedding: embedding,
    usuario_id: userId,
    limite: limit
  });
  
  return data;
});

// Iniciar servidor MCP
if (config.mcp.enabled) {
  mcpServer.start();
  console.log(`✅ MCP Server corriendo en puerto ${config.mcp.port}`);
}

export default mcpServer;
```

---

## 🔧 Herramientas (Tools) Disponibles

### 1. **getUserCourses**
Obtiene los cursos de un usuario.

```javascript
// Uso desde Gemini
const courses = await mcp.call('getUserCourses', { userId: 'uuid-del-usuario' });
```

### 2. **getCourseDocuments**
Obtiene los documentos de un curso.

```javascript
const documents = await mcp.call('getCourseDocuments', { courseId: 'uuid-del-curso' });
```

### 3. **searchSimilarChunks**
Busca chunks similares por embedding.

```javascript
const chunks = await mcp.call('searchSimilarChunks', {
  embedding: [0.1, 0.2, ..., 0.8], // Vector de 768 dimensiones
  userId: 'uuid-del-usuario',
  limit: 5
});
```

---

## 🤖 Integración con Gemini

```javascript
// backend/src/services/gemini/chat.js
import { mcpServer } from '../mcp/mcpServer.js';

export async function generateChatResponse({ userMessage, userId }) {
  // La IA puede decidir usar MCP si necesita datos
  const chat = chatModel.startChat({
    tools: [
      {
        name: 'getUserCourses',
        description: 'Obtiene los cursos del usuario',
        parameters: {
          userId: { type: 'string' }
        }
      }
    ]
  });
  
  const result = await chat.sendMessage(userMessage);
  
  // Si la IA llama a una herramienta MCP, ejecutarla
  if (result.functionCalls) {
    const toolResults = await Promise.all(
      result.functionCalls.map(call => 
        mcpServer.executeTool(call.name, call.args)
      )
    );
    
    // Enviar resultados de vuelta a la IA
    const finalResult = await chat.sendMessage(toolResults);
    return finalResult.response.text();
  }
  
  return result.response.text();
}
```

---

## 🔒 Seguridad

### ✅ Ventajas de MCP

- **No expone SQL directamente** a la IA
- **Control granular** de qué puede consultar la IA
- **Validación** de parámetros antes de ejecutar
- **Logging** de todas las llamadas

### ⚠️ Importante

- Solo exponer funciones necesarias
- Validar siempre el `userId`
- No permitir queries arbitrarios
- Limitar resultados (pagination)

---

## 🧪 Probar MCP

```javascript
// backend/test-mcp.js
import mcpServer from './src/services/mcp/mcpServer.js';

async function test() {
  const courses = await mcpServer.executeTool('getUserCourses', {
    userId: 'tu-user-id-de-prueba'
  });
  
  console.log('Cursos:', courses);
}

test();
```

---

## ✅ Checklist MCP

- [ ] Instalar `@modelcontextprotocol/server-supabase`
- [ ] Configurar variables de entorno
- [ ] Definir tools necesarios
- [ ] Integrar con Gemini
- [ ] Probar herramientas
- [ ] Validar seguridad

---

## 📚 Recursos

- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [Supabase MCP Docs](https://supabase.com/docs/guides/ai/mcp)

---

**Ver más:** [Frontend](./FRONTEND.md) | [Backend](./BACKEND.md) | [Documentación General](./README.md)
