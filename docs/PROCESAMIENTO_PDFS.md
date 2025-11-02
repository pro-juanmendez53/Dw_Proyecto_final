# Cómo Probar el Procesamiento de PDFs

## ✅ Paso a Paso

### 1. **Reiniciar el Servidor Backend**

El servidor anterior sigue corriendo. Necesitas reiniciarlo para cargar los nuevos servicios:

1. Ve al terminal donde está corriendo el backend (puerto 5000)
2. Presiona **`Ctrl + C`** para detenerlo
3. Ejecuta **`npm start`** nuevamente

### 2. **Obtener Token de Autenticación**

Todos los endpoints requieren autenticación. Por ahora, necesitas:

**Opción A: Crear usuario en Supabase manualmente**
1. Ve a tu proyecto Supabase → Authentication → Users
2. Click en "Add user" → "Create new user"
3. Ingresa email y contraseña
4. Copia el User UID generado

**Opción B: Usar API de Supabase para obtener token**
```powershell
# Registrar usuario (cambia los datos)
$body = @{
  email = "test@example.com"
  password = "test123456"
} | ConvertTo-Json

curl -X POST "https://TU_PROYECTO.supabase.co/auth/v1/signup" `
  -H "apikey: TU_ANON_KEY" `
  -H "Content-Type: application/json" `
  -d $body
```

### 3. **Crear un Curso**

Primero necesitas un curso donde subir el documento:

```powershell
$token = "TU_TOKEN_JWT_AQUI"
$body = @{
  name = "Física Cuántica"
  description = "Curso de mecánica cuántica"
} | ConvertTo-Json

curl -X POST "http://localhost:5000/api/courses" `
  -H "Authorization: Bearer $token" `
  -H "Content-Type: application/json" `
  -d $body
```

**Respuesta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-...",  // ⚠️ GUARDA ESTE ID
    "name": "Física Cuántica",
    "..."
  }
}
```

### 4. **Subir un Documento PDF**

**Con Thunder Client:**
1. Method: `POST`
2. URL: `http://localhost:5000/api/documents/upload`
3. Headers:
   - `Authorization: Bearer TU_TOKEN`
4. Body → Form:
   - `file`: Selecciona un archivo PDF
   - `course_id`: El UUID del curso creado
   - `title`: "Mi Primer Documento"

**Con curl (PowerShell):**
```powershell
$token = "TU_TOKEN_AQUI"
$courseId = "UUID_DEL_CURSO"
$pdfPath = "C:\ruta\a\tu\documento.pdf"

curl -X POST "http://localhost:5000/api/documents/upload" `
  -H "Authorization: Bearer $token" `
  -F "file=@$pdfPath" `
  -F "course_id=$courseId" `
  -F "title=Mi Primer Documento"
```

**Respuesta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "doc-uuid-123",  // ⚠️ GUARDA ESTE ID
    "status": "pending",    // Se procesará automáticamente
    "title": "Mi Primer Documento",
    "..."
  },
  "message": "Documento subido exitosamente. El procesamiento se iniciará automáticamente."
}
```

### 5. **Verificar el Procesamiento**

El procesamiento ocurre en segundo plano. Verifica el estado:

```powershell
$token = "TU_TOKEN_AQUI"
$docId = "doc-uuid-123"

curl -X GET "http://localhost:5000/api/documents/$docId" `
  -H "Authorization: Bearer $token"
```

**Estados posibles:**
- `"status": "pending"` → Aún no ha iniciado
- `"status": "processing"` → En proceso (extrayendo texto, generando chunks)
- `"status": "processed"` → ✅ Completado exitosamente
- `"status": "error"` → ❌ Error (ver logs del servidor)

**Logs del servidor** (verás algo así):
```
🔄 [Background] Iniciando procesamiento de: Mi Primer Documento
📄 PDF procesado: 5 páginas, 2458 caracteres
✂️ Texto dividido en 6 chunks
✅ [Background] Generados 6 chunks
🧠 [Background] Generando embeddings...
⚠️ Modelo de embeddings no disponible, usando vectores dummy
📊 Procesados 5/6 embeddings
📊 Procesados 6/6 embeddings
✅ [Background] Embeddings generados
✅ [Background] Documento Mi Primer Documento procesado exitosamente
```

### 6. **Ver los Chunks Generados**

Una vez que el estado sea `"processed"`:

```powershell
$token = "TU_TOKEN_AQUI"
$docId = "doc-uuid-123"

curl -X GET "http://localhost:5000/api/documents/$docId/chunks" `
  -H "Authorization: Bearer $token"
```

**Respuesta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "id": "chunk-uuid-1",
      "chunk_index": 0,
      "content": "Introducción a la física cuántica. La mecánica cuántica es...",
      "metadata": {
        "chunk_index": 0,
        "char_count": 487,
        "word_count": 76,
        "document_title": "Mi Primer Documento",
        "preview": "Introducción a la física cuántica. La mecánica..."
      },
      "created_at": "2024-01-01T00:00:00Z"
    },
    {
      "id": "chunk-uuid-2",
      "chunk_index": 1,
      "content": "cuántica es una rama fundamental de la física...",
      "...": "..."
    }
  ],
  "count": 6
}
```

### 7. **Re-procesar un Documento (si falló)**

Si el documento tiene `status: "error"`, puedes reprocesarlo:

```powershell
$token = "TU_TOKEN_AQUI"
$docId = "doc-uuid-123"

curl -X POST "http://localhost:5000/api/documents/$docId/process" `
  -H "Authorization: Bearer $token"
```

---

## 🧪 Archivo PDF de Prueba

Si no tienes un PDF, puedes:

**Opción 1: Crear uno simple**
1. Abre Word o Google Docs
2. Escribe varios párrafos de texto (al menos 1000 caracteres)
3. Exporta como PDF

**Opción 2: Descargar PDF público**
```powershell
# Descargar un PDF de ejemplo de arXiv
curl -o "test.pdf" "https://arxiv.org/pdf/quant-ph/0410100.pdf"
```

---

## ⚠️ Notas Importantes

1. **Embeddings dummy**: Sin la API key de Google, se generan vectores de ceros. La búsqueda semántica NO funcionará hasta configurar Gemini.

2. **Procesamiento automático**: Después del upload, el procesamiento inicia solo. Espera 5-10 segundos antes de verificar el estado.

3. **Errores comunes**:
   - `"El PDF no contiene texto extraíble"`: El PDF es una imagen escaneada sin OCR
   - `"Curso no encontrado"`: El `course_id` no existe o no pertenece al usuario
   - `401 Unauthorized`: Token inválido o expirado

4. **Ver logs**: Mantén el terminal del backend visible para ver el progreso del procesamiento en tiempo real.

---

## ✅ Checklist de Verificación

- [ ] Servidor backend reiniciado exitosamente
- [ ] Usuario creado y token JWT obtenido
- [ ] Curso creado con `POST /api/courses`
- [ ] PDF subido con `POST /api/documents/upload`
- [ ] Estado del documento verificado (`GET /api/documents/:id`)
- [ ] Estado cambió de `pending` → `processing` → `processed`
- [ ] Chunks recuperados exitosamente (`GET /api/documents/:id/chunks`)
- [ ] Logs del servidor muestran procesamiento exitoso

---

## 🎯 Próximos Pasos

Una vez que el procesamiento funcione:
1. Configurar Google AI API key para embeddings reales
2. Implementar búsqueda semántica con `buscar_chunks_similares()`
3. Crear endpoints de chat con RAG
4. Desarrollar frontend para visualizar todo el proceso
