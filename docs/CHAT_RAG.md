# Guía Rápida: Probar Chat con RAG

## 🚀 Inicio Rápido

### 1. Reiniciar el Servidor Backend

```powershell
# En el terminal del backend
Ctrl + C
npm start
```

### 2. Flujo Completo de Prueba

#### Paso 1: Crear un curso
```powershell
$token = "TU_TOKEN_JWT"
$body = @{ name = "Física Cuántica"; description = "Curso de prueba" } | ConvertTo-Json
curl -X POST "http://localhost:5000/api/courses" -H "Authorization: Bearer $token" -H "Content-Type: application/json" -d $body
```
**Guardar**: `course_id` de la respuesta

#### Paso 2: Subir un PDF
```powershell
$token = "TU_TOKEN_JWT"
$courseId = "COURSE_ID_AQUI"
$pdfPath = "C:\ruta\a\tu\documento.pdf"

curl -X POST "http://localhost:5000/api/documents/upload" `
  -H "Authorization: Bearer $token" `
  -F "file=@$pdfPath" `
  -F "course_id=$courseId" `
  -F "title=Introducción a la Física Cuántica"
```
**Guardar**: `document_id` de la respuesta

#### Paso 3: Esperar procesamiento (5-10 segundos)

Verificar estado del documento:
```powershell
$token = "TU_TOKEN_JWT"
$docId = "DOCUMENT_ID_AQUI"
curl -X GET "http://localhost:5000/api/documents/$docId" -H "Authorization: Bearer $token"
```

Buscar en la respuesta:
```json
{
  "status": "processed"  // ✅ Listo para chat
}
```

#### Paso 4: Hacer pregunta al chat 💬

```powershell
$token = "TU_TOKEN_JWT"
$courseId = "COURSE_ID_AQUI"
$body = @{
  message = "¿Qué temas se cubren en este documento?"
  course_id = $courseId
} | ConvertTo-Json

curl -X POST "http://localhost:5000/api/chat" `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d $body
```

#### Respuesta esperada:

**Con Gemini configurado:**
```json
{
  "success": true,
  "data": {
    "question": "¿Qué temas se cubren en este documento?",
    "answer": "Según el documento 'Introducción a la Física Cuántica', se cubren los siguientes temas principales: 1) El principio de superposición cuántica...",
    "sources": [
      {
        "document_title": "Introducción a la Física Cuántica",
        "chunk_preview": "...",
        "similarity": 85
      }
    ]
  }
}
```

**Sin Gemini (modo fallback):**
```json
{
  "success": true,
  "data": {
    "question": "¿Qué temas se cubren en este documento?",
    "answer": "Encontré la siguiente información relacionada:\n\nFragmento 1: ...\n\n*Nota: Esta es una respuesta automática. Configura la API de Google AI.*",
    "sources": []
  }
}
```

#### Paso 5: Ver historial

```powershell
$token = "TU_TOKEN_JWT"
curl -X GET "http://localhost:5000/api/chat/history" -H "Authorization: Bearer $token"
```

---

## 📝 Ejemplos de Preguntas

### Preguntas sobre contenido:
- "¿Qué es el principio de superposición cuántica?"
- "Explícame el concepto de entrelazamiento cuántico"
- "¿Cuáles son las aplicaciones de la física cuántica?"
- "Resume los conceptos principales del documento"

### Preguntas de seguimiento:
- "¿Puedes dar un ejemplo?"
- "¿Cómo se relaciona esto con [otro concepto]?"
- "Profundiza más en ese tema"

### Preguntas que NO funcionarán:
- "¿Quién ganó el mundial de fútbol?" (no está en los documentos)
- "Háblame del clima" (fuera del contexto del curso)

---

## 🔍 Verificar Funcionamiento

### Logs del servidor (deberías ver):
```
💬 Nueva pregunta de usuario: "¿Qué es...?"
📚 Curso específico: abc-123
🔍 Buscando chunks similares para: "¿Qué es...?"
✅ Encontrados 3 chunks relevantes
📊 Chunks recuperados: 3
🤖 Generando respuesta con Gemini...
✅ Respuesta generada exitosamente
✅ Respuesta generada y guardada
```

### Si ves esto, funciona perfectamente ✅

### Errores comunes:

**"No se encontró información relevante"**
- ✅ Normal si la pregunta no está relacionada con el PDF
- Prueba con preguntas sobre el contenido real del documento

**"⚠️ Generando respuesta de respaldo (Gemini no disponible)"**
- ✅ Funciona, pero sin IA (necesitas configurar API key)
- Igual puedes ver los fragmentos encontrados

**"❌ Error al procesar mensaje"**
- ❌ Verifica los logs del servidor para más detalles

---

## 🧪 Pruebas Avanzadas

### 1. Chat conversacional (con historial)

Primera pregunta:
```json
{ "message": "¿Qué es la dualidad onda-partícula?" }
```

Segunda pregunta (referencia a la anterior):
```json
{ "message": "¿Puedes dar un ejemplo de eso?" }
```

El sistema usa el historial para entender el contexto.

### 2. Búsqueda en múltiples documentos

Sube varios PDFs al mismo curso, luego pregunta:
```json
{ 
  "message": "Compara los conceptos de los diferentes documentos",
  "course_id": "curso-uuid"
}
```

### 3. Búsqueda global (sin course_id)

```json
{ "message": "¿Qué temas tengo disponibles?" }
```

Busca en TODOS tus documentos de TODOS tus cursos.

---

## ⚠️ Limitaciones Actuales

### Sin Google AI API Key:
- ❌ Embeddings = vectores de ceros
- ❌ Similitud siempre = 0%
- ❌ No encuentra chunks relevantes
- ✅ Respuesta fallback funciona

### Solución: Configurar API Key
1. Ve a `backend/.env`
2. Descomenta: `GOOGLE_AI_API_KEY=tu_api_key_aqui`
3. Ve a `backend/src/config/config.js`
4. Descomenta validación de líneas 12-14
5. Ve a `backend/src/services/gemini/client.js`
6. Descomenta imports y exports
7. Reinicia el servidor

---

## ✅ Checklist de Verificación

- [ ] Servidor backend reiniciado
- [ ] Token JWT obtenido
- [ ] Curso creado
- [ ] PDF subido exitosamente
- [ ] Documento en estado `"processed"`
- [ ] Chunks generados (verificar con GET `/api/documents/:id/chunks`)
- [ ] Pregunta enviada a `/api/chat`
- [ ] Respuesta recibida (con o sin IA)
- [ ] Historial guardado (verificar con GET `/api/chat/history`)
- [ ] Logs del servidor muestran flujo completo

---

## 🎯 Próximos Pasos

Si todo funciona:
1. **Configura Google AI API key** para funcionalidad completa
2. **Prueba con documentos reales** de tus cursos
3. **Experimenta con diferentes preguntas** para ver la calidad
4. **Desarrolla el frontend** para visualizar todo

Si algo falla:
1. Revisa los logs del servidor
2. Verifica que el documento esté procesado
3. Asegúrate de que el PDF tenga texto extraíble
4. Comprueba que los chunks se hayan generado
