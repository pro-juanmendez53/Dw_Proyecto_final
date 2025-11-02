# Pruebas de Endpoints - API de Cursos y Documentos

Este archivo contiene ejemplos para probar los endpoints CRUD usando **Thunder Client**, **Postman**, o **curl**.

## ⚠️ **Importante: Autenticación Requerida**

Todos los endpoints de `/api/courses` y `/api/documents` requieren un **token JWT de Supabase** en el header `Authorization`.

### Cómo obtener el token:
1. Ir al frontend (http://localhost:3000)
2. Registrarse o iniciar sesión
3. Abrir DevTools → Console
4. Ejecutar:
```javascript
const { data } = await supabase.auth.getSession()
console.log(data.session.access_token)
```
5. Copiar el token y usarlo en las pruebas

---

## 🔧 Configuración de Thunder Client / Postman

### Headers comunes:
```
Authorization: Bearer TU_TOKEN_AQUI
Content-Type: application/json
```

---

## 📋 Endpoints Disponibles

### 1. **GET /api/courses** - Listar todos los cursos

Obtiene todos los cursos del usuario autenticado.

#### Thunder Client / Postman:
```
Method: GET
URL: http://localhost:5000/api/courses
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
curl -X GET "http://localhost:5000/api/courses" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1234",
      "user_id": "user-uuid",
      "name": "Matemáticas Avanzadas",
      "description": "Curso de cálculo diferencial",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "count": 1
}
```

---

### 2. **POST /api/courses** - Crear un nuevo curso

Crea un curso nuevo asociado al usuario autenticado.

#### Thunder Client / Postman:
```
Method: POST
URL: http://localhost:5000/api/courses
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  Content-Type: application/json
Body (JSON):
{
  "name": "Física Cuántica",
  "description": "Introducción a la mecánica cuántica"
}
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$body = @{
  name = "Física Cuántica"
  description = "Introducción a la mecánica cuántica"
} | ConvertTo-Json

curl -X POST "http://localhost:5000/api/courses" `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d $body
```

#### Respuesta exitosa (201):
```json
{
  "success": true,
  "data": {
    "id": "new-uuid",
    "user_id": "user-uuid",
    "name": "Física Cuántica",
    "description": "Introducción a la mecánica cuántica",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  },
  "message": "Curso creado exitosamente"
}
```

#### Error (400) - Nombre vacío:
```json
{
  "success": false,
  "error": "Datos inválidos",
  "message": "El nombre del curso es obligatorio"
}
```

---

### 3. **GET /api/courses/:id** - Obtener un curso por ID

Obtiene los detalles de un curso específico.

#### Thunder Client / Postman:
```
Method: GET
URL: http://localhost:5000/api/courses/a1b2c3d4-5678-90ab-cdef-1234567890ab
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$courseId = "a1b2c3d4-5678-90ab-cdef-1234567890ab"
curl -X GET "http://localhost:5000/api/courses/$courseId" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-5678-90ab-cdef-1234567890ab",
    "user_id": "user-uuid",
    "name": "Física Cuántica",
    "description": "Introducción a la mecánica cuántica",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

#### Error (404) - Curso no encontrado:
```json
{
  "success": false,
  "error": "Curso no encontrado",
  "message": "El curso no existe o no tienes permiso para acceder"
}
```

---

### 4. **PUT /api/courses/:id** - Actualizar un curso

Actualiza el nombre y/o descripción de un curso existente.

#### Thunder Client / Postman:
```
Method: PUT
URL: http://localhost:5000/api/courses/a1b2c3d4-5678-90ab-cdef-1234567890ab
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  Content-Type: application/json
Body (JSON):
{
  "name": "Física Cuántica Avanzada",
  "description": "Mecánica cuántica avanzada y relativista"
}
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$courseId = "a1b2c3d4-5678-90ab-cdef-1234567890ab"
$body = @{
  name = "Física Cuántica Avanzada"
  description = "Mecánica cuántica avanzada y relativista"
} | ConvertTo-Json

curl -X PUT "http://localhost:5000/api/courses/$courseId" `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d $body
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-5678-90ab-cdef-1234567890ab",
    "user_id": "user-uuid",
    "name": "Física Cuántica Avanzada",
    "description": "Mecánica cuántica avanzada y relativista",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T12:00:00Z"
  },
  "message": "Curso actualizado exitosamente"
}
```

---

### 5. **DELETE /api/courses/:id** - Eliminar un curso

Elimina un curso permanentemente de la base de datos.

#### Thunder Client / Postman:
```
Method: DELETE
URL: http://localhost:5000/api/courses/a1b2c3d4-5678-90ab-cdef-1234567890ab
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$courseId = "a1b2c3d4-5678-90ab-cdef-1234567890ab"
curl -X DELETE "http://localhost:5000/api/courses/$courseId" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-5678-90ab-cdef-1234567890ab",
    "user_id": "user-uuid",
    "name": "Física Cuántica Avanzada",
    "description": "Mecánica cuántica avanzada y relativista",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T12:00:00Z"
  },
  "message": "Curso eliminado exitosamente"
}
```

---

## ❌ Errores Comunes

### 401 - No autenticado
```json
{
  "error": "No autenticado",
  "message": "Token de autenticación no proporcionado"
}
```
**Solución**: Verifica que el header `Authorization: Bearer TOKEN` esté presente.

### 401 - Token inválido
```json
{
  "error": "Token inválido",
  "message": "El token de autenticación no es válido o ha expirado"
}
```
**Solución**: Obtén un nuevo token desde el frontend.

### 404 - Curso no encontrado
```json
{
  "success": false,
  "error": "Curso no encontrado",
  "message": "El curso no existe o no tienes permiso para acceder"
}
```
**Solución**: Verifica que el ID del curso sea correcto y pertenezca al usuario autenticado.

### 500 - Error del servidor
```json
{
  "success": false,
  "error": "Error al crear curso",
  "message": "..."
}
```
**Solución**: Revisa los logs del servidor backend para más detalles.

---

## 🔐 Seguridad

- **RLS (Row Level Security)**: Supabase garantiza que cada usuario solo puede ver/editar sus propios datos
- **JWT Validation**: El middleware verifica el token con `supabase.auth.getUser()`
- **Service Role Key**: Solo el backend tiene acceso completo a la base de datos
- **File Validation**: Multer valida tipo (solo PDF) y tamaño (máx. 10 MB)

---

# � API de Documentos

## Endpoints de Documentos

### 1. **GET /api/documents** - Listar documentos

Obtiene todos los documentos del usuario, opcionalmente filtrados por curso.

#### Thunder Client / Postman:
```
Method: GET
URL: http://localhost:5000/api/documents
Query Params (opcional):
  course_id: uuid-del-curso
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
# Todos los documentos
curl -X GET "http://localhost:5000/api/documents" -H "Authorization: Bearer $token"

# Filtrados por curso
$courseId = "uuid-del-curso"
curl -X GET "http://localhost:5000/api/documents?course_id=$courseId" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "doc-uuid",
      "user_id": "user-uuid",
      "course_id": "course-uuid",
      "title": "Capítulo 1 - Introducción",
      "file_name": "capitulo1.pdf",
      "file_path": "/uploads/capitulo1-123456.pdf",
      "file_size": 2048576,
      "mime_type": "application/pdf",
      "status": "processed",
      "created_at": "2024-01-01T00:00:00Z",
      "courses": {
        "id": "course-uuid",
        "name": "Física Cuántica"
      }
    }
  ],
  "count": 1
}
```

---

### 2. **POST /api/documents/upload** - Subir documento PDF

Sube un archivo PDF y lo asocia a un curso.

#### Thunder Client / Postman:
```
Method: POST
URL: http://localhost:5000/api/documents/upload
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Body Type: Form (multipart/form-data)
Form Fields:
  - file: [Seleccionar archivo PDF]
  - course_id: uuid-del-curso
  - title: "Capítulo 1 - Introducción"
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$courseId = "uuid-del-curso"
$filePath = "C:\ruta\al\archivo.pdf"

curl -X POST "http://localhost:5000/api/documents/upload" `
  -H "Authorization: Bearer $token" `
  -F "file=@$filePath" `
  -F "course_id=$courseId" `
  -F "title=Capítulo 1 - Introducción"
```

#### Respuesta exitosa (201):
```json
{
  "success": true,
  "data": {
    "id": "new-doc-uuid",
    "user_id": "user-uuid",
    "course_id": "course-uuid",
    "title": "Capítulo 1 - Introducción",
    "file_name": "capitulo1.pdf",
    "file_path": "/uploads/capitulo1-123456.pdf",
    "file_size": 2048576,
    "mime_type": "application/pdf",
    "status": "pending",
    "created_at": "2024-01-01T00:00:00Z"
  },
  "message": "Documento subido exitosamente. Procesamiento pendiente."
}
```

#### Errores comunes:

**400 - Archivo no proporcionado:**
```json
{
  "success": false,
  "error": "Archivo requerido",
  "message": "Debes subir un archivo PDF"
}
```

**400 - Tipo de archivo inválido:**
```json
{
  "success": false,
  "error": "Archivo no válido",
  "message": "Solo se permiten archivos PDF"
}
```

**400 - Archivo muy grande:**
```json
{
  "success": false,
  "error": "Archivo demasiado grande",
  "message": "El archivo no debe superar los 10 MB"
}
```

**404 - Curso no encontrado:**
```json
{
  "success": false,
  "error": "Curso no encontrado",
  "message": "El curso no existe o no tienes permiso para usarlo"
}
```

---

### 3. **GET /api/documents/:id** - Obtener documento por ID

Obtiene la información de un documento específico.

#### Thunder Client / Postman:
```
Method: GET
URL: http://localhost:5000/api/documents/doc-uuid
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$docId = "doc-uuid"
curl -X GET "http://localhost:5000/api/documents/$docId" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "id": "doc-uuid",
    "user_id": "user-uuid",
    "course_id": "course-uuid",
    "title": "Capítulo 1 - Introducción",
    "file_name": "capitulo1.pdf",
    "file_path": "/uploads/capitulo1-123456.pdf",
    "file_size": 2048576,
    "mime_type": "application/pdf",
    "status": "processed",
    "created_at": "2024-01-01T00:00:00Z",
    "courses": {
      "id": "course-uuid",
      "name": "Física Cuántica"
    }
  }
}
```

---

### 4. **GET /api/documents/:id/chunks** - Obtener chunks procesados

Obtiene todos los chunks de texto generados del PDF.

#### Thunder Client / Postman:
```
Method: GET
URL: http://localhost:5000/api/documents/doc-uuid/chunks
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$docId = "doc-uuid"
curl -X GET "http://localhost:5000/api/documents/$docId/chunks" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "chunk-uuid-1",
      "chunk_index": 0,
      "content": "Introducción a la física cuántica...",
      "metadata": {
        "page": 1,
        "position": 0
      },
      "created_at": "2024-01-01T00:00:00Z"
    },
    {
      "id": "chunk-uuid-2",
      "chunk_index": 1,
      "content": "La mecánica cuántica es una rama...",
      "metadata": {
        "page": 1,
        "position": 500
      },
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "count": 2
}
```

---

### 5. **PUT /api/documents/:id** - Actualizar título

Actualiza el título de un documento.

#### Thunder Client / Postman:
```
Method: PUT
URL: http://localhost:5000/api/documents/doc-uuid
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  Content-Type: application/json
Body (JSON):
{
  "title": "Capítulo 1 - Introducción (Actualizado)"
}
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$docId = "doc-uuid"
$body = @{
  title = "Capítulo 1 - Introducción (Actualizado)"
} | ConvertTo-Json

curl -X PUT "http://localhost:5000/api/documents/$docId" `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d $body
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "id": "doc-uuid",
    "title": "Capítulo 1 - Introducción (Actualizado)",
    "...": "..."
  },
  "message": "Documento actualizado exitosamente"
}
```

---

### 6. **DELETE /api/documents/:id** - Eliminar documento

Elimina un documento (archivo físico + registros de base de datos + chunks).

#### Thunder Client / Postman:
```
Method: DELETE
URL: http://localhost:5000/api/documents/doc-uuid
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$docId = "doc-uuid"
curl -X DELETE "http://localhost:5000/api/documents/$docId" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "id": "doc-uuid",
    "...": "..."
  },
  "message": "Documento eliminado exitosamente"
}
```

---

### 7. **POST /api/documents/:id/process** - Procesar documento manualmente

Procesa un documento manualmente (extrae texto, genera chunks y embeddings).

**Nota**: El procesamiento también se inicia automáticamente después del upload.

#### Thunder Client / Postman:
```
Method: POST
URL: http://localhost:5000/api/documents/doc-uuid/process
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$docId = "doc-uuid"
curl -X POST "http://localhost:5000/api/documents/$docId/process" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "document": {
      "id": "doc-uuid",
      "status": "processed",
      "...": "..."
    },
    "chunks_count": 25,
    "processing_summary": {
      "total_chunks": 25,
      "total_characters": 12500,
      "embeddings_generated": 25
    }
  },
  "message": "Documento procesado exitosamente"
}
```

#### Errores comunes:

**400 - Ya procesado:**
```json
{
  "success": false,
  "error": "Documento ya procesado",
  "message": "Este documento ya fue procesado exitosamente"
}
```

**500 - Error de procesamiento:**
```json
{
  "success": false,
  "error": "Error al procesar documento",
  "message": "El PDF no contiene texto extraíble"
}
```

---

## 🔄 Flujo de Procesamiento

1. **Upload**: `POST /api/documents/upload`
   - Sube archivo PDF
   - Estado inicial: `pending`
   - Procesamiento automático se inicia en segundo plano

2. **Verificar estado**: `GET /api/documents/:id`
   - `status: "processing"` → En proceso
   - `status: "processed"` → Completado
   - `status: "error"` → Error (reprocesar con `/process`)

3. **Ver chunks**: `GET /api/documents/:id/chunks`
   - Solo disponible cuando `status: "processed"`

4. **Re-procesar** (si falla): `POST /api/documents/:id/process`
   - Extrae texto nuevamente
   - Genera chunks y embeddings

---

## 📌 Próximos pasos

Una vez que hayas probado estos endpoints, puedes continuar con:
1. ✅ ~~Implementar procesamiento de PDFs~~ **COMPLETADO**
2. ✅ ~~Generar embeddings~~ **COMPLETADO** (usa vectores dummy sin API key)
3. ✅ ~~Implementar búsqueda semántica con vectores~~ **COMPLETADO**
4. ✅ ~~Crear endpoints de chat con RAG~~ **COMPLETADO**
5. Desarrollar el frontend para subir archivos
6. Configurar Google AI API key para embeddings y chat reales

---

# 💬 API de Chat con RAG

## Endpoints de Chat

### 1. **POST /api/chat** - Enviar mensaje al asistente IA

Envía una pregunta y recibe una respuesta generada con RAG (búsqueda semántica + IA).

#### Thunder Client / Postman:
```
Method: POST
URL: http://localhost:5000/api/chat
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  Content-Type: application/json
Body (JSON):
{
  "message": "¿Qué es el principio de superposición cuántica?",
  "course_id": "uuid-del-curso"  // Opcional: busca solo en este curso
}
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$courseId = "uuid-del-curso"  # Opcional
$body = @{
  message = "¿Qué es el principio de superposición cuántica?"
  course_id = $courseId
} | ConvertTo-Json

curl -X POST "http://localhost:5000/api/chat" `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d $body
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "question": "¿Qué es el principio de superposición cuántica?",
    "answer": "Según los documentos proporcionados, el principio de superposición cuántica establece que un sistema cuántico puede existir en múltiples estados simultáneamente hasta que sea medido. Cuando se realiza una medición, el sistema 'colapsa' a un estado definido. Este es uno de los conceptos fundamentales de la mecánica cuántica que diferencia el comportamiento cuántico del clásico.",
    "sources": [
      {
        "document_title": "Capítulo 1 - Introducción a la Física Cuántica",
        "document_id": "doc-uuid",
        "chunk_preview": "El principio de superposición cuántica es fundamental en la mecánica cuántica. Según este principio, un sistema puede estar en múltiples...",
        "similarity": 87
      },
      {
        "document_title": "Fundamentos Teóricos",
        "document_id": "doc-uuid-2",
        "chunk_preview": "La superposición es observable en experimentos como el de la doble rendija, donde una partícula parece pasar por ambas...",
        "similarity": 72
      }
    ],
    "chat_id": "chat-uuid-123"
  }
}
```

#### Sin contexto relevante:
```json
{
  "success": true,
  "data": {
    "question": "¿Cuál es la capital de Francia?",
    "answer": "Lo siento, no encontré información relevante en los documentos sobre: '¿Cuál es la capital de Francia?'. Por favor, intenta reformular tu pregunta o asegúrate de que el tema esté cubierto en los documentos subidos.",
    "sources": [],
    "chat_id": "chat-uuid-124"
  }
}
```

#### Errores comunes:

**400 - Pregunta inválida:**
```json
{
  "success": false,
  "error": "Pregunta inválida",
  "message": "La pregunta es demasiado corta (mínimo 3 caracteres)"
}
```

---

### 2. **GET /api/chat/history** - Obtener historial de chat

Obtiene el historial de conversaciones del usuario.

#### Thunder Client / Postman:
```
Method: GET
URL: http://localhost:5000/api/chat/history
Query Params (opcional):
  course_id: uuid-del-curso
  limit: 50
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"

# Todo el historial
curl -X GET "http://localhost:5000/api/chat/history" -H "Authorization: Bearer $token"

# Filtrado por curso
$courseId = "uuid-del-curso"
curl -X GET "http://localhost:5000/api/chat/history?course_id=$courseId&limit=20" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "chat-uuid-1",
      "user_id": "user-uuid",
      "course_id": "course-uuid",
      "user_message": "¿Qué es el principio de superposición?",
      "ai_response": "Según los documentos...",
      "context_chunks": [
        {
          "chunk_id": "chunk-uuid",
          "document_id": "doc-uuid",
          "similarity": 0.87
        }
      ],
      "created_at": "2024-01-01T10:00:00Z"
    }
  ],
  "count": 1
}
```

---

### 3. **GET /api/chat/history/:courseId** - Historial por curso

Obtiene el historial de un curso específico con información del curso.

#### Thunder Client / Postman:
```
Method: GET
URL: http://localhost:5000/api/chat/history/uuid-del-curso
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$courseId = "uuid-del-curso"
curl -X GET "http://localhost:5000/api/chat/history/$courseId" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "course": {
      "id": "course-uuid",
      "name": "Física Cuántica"
    },
    "messages": [
      {
        "id": "chat-uuid-1",
        "user_message": "...",
        "ai_response": "...",
        "created_at": "..."
      }
    ],
    "count": 5
  }
}
```

---

### 4. **DELETE /api/chat/history** - Limpiar historial

Elimina todo el historial de chat o solo de un curso específico.

#### Thunder Client / Postman:
```
Method: DELETE
URL: http://localhost:5000/api/chat/history
Query Params (opcional):
  course_id: uuid-del-curso  // Si se especifica, elimina solo de ese curso
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"

# Eliminar todo
curl -X DELETE "http://localhost:5000/api/chat/history" -H "Authorization: Bearer $token"

# Eliminar solo de un curso
$courseId = "uuid-del-curso"
curl -X DELETE "http://localhost:5000/api/chat/history?course_id=$courseId" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "message": "Historial completo eliminado exitosamente"
}
```

---

### 5. **DELETE /api/chat/history/:id** - Eliminar mensaje específico

Elimina un mensaje individual del historial.

#### Thunder Client / Postman:
```
Method: DELETE
URL: http://localhost:5000/api/chat/history/chat-uuid
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### curl (PowerShell):
```powershell
$token = "TU_TOKEN_AQUI"
$chatId = "chat-uuid"
curl -X DELETE "http://localhost:5000/api/chat/history/$chatId" -H "Authorization: Bearer $token"
```

#### Respuesta exitosa (200):
```json
{
  "success": true,
  "data": {
    "id": "chat-uuid",
    "...": "..."
  },
  "message": "Mensaje eliminado exitosamente"
}
```

---

## 🔄 Flujo Completo de RAG

1. **Usuario hace pregunta**: `POST /api/chat`
   ```json
   { "message": "¿Qué es X?" }
   ```

2. **Backend genera embedding** de la pregunta
   - Usa Google AI text-embedding-004 (o vector dummy sin API key)

3. **Búsqueda vectorial** en PostgreSQL
   - Función `buscar_chunks_similares()`
   - Encuentra los 5 chunks más similares
   - Umbral de similitud: 0.3 (30%)

4. **Construcción de contexto**
   - Fragmentos recuperados + metadata
   - Historial de conversación reciente (últimos 3 mensajes)

5. **Generación de respuesta**
   - Gemini 2.0 Flash con prompt RAG
   - Instrucciones: responder solo con información del contexto
   - Respuesta educativa y concisa

6. **Guardado en historial**
   - Tabla `chat_history`
   - Incluye chunks usados como contexto

7. **Respuesta al usuario**
   - Respuesta de la IA
   - Fuentes (documentos y similitud)
   - ID del chat guardado

---

## ⚠️ Limitaciones Actuales

### Sin API Key de Google:
- ✅ Búsqueda vectorial funciona (usa vectores dummy de ceros)
- ❌ **NO** encontrará chunks relevantes (todos tienen similitud 0)
- ✅ Respuesta fallback: muestra fragmentos sin IA
- 📝 Mensaje: "Esta es una respuesta automática. Configura la API..."

### Con API Key configurada:
- ✅ Embeddings reales (768 dimensiones)
- ✅ Búsqueda semántica precisa
- ✅ Respuestas generadas por Gemini
- ✅ RAG completo funcional

---

## 📌 Próximos pasos

Una vez que hayas probado estos endpoints, puedes continuar con:
1. ✅ ~~Implementar procesamiento de PDFs~~ **COMPLETADO**
2. ✅ ~~Generar embeddings~~ **COMPLETADO**
3. ✅ ~~Implementar búsqueda semántica~~ **COMPLETADO**
4. ✅ ~~Crear endpoints de chat con RAG~~ **COMPLETADO**
5. **Configurar Google AI API key** para funcionalidad completa
6. Desarrollar el frontend (autenticación, UI de chat, upload de PDFs)
7. Implementar streaming de respuestas en tiempo real
8. Agregar más características (exportar conversaciones, feedback, etc.)
