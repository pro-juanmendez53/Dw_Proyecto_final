# Database - Plataforma RAG

Scripts SQL para la base de datos en Supabase.

## 📊 Base de Datos

- **Plataforma:** Supabase (PostgreSQL + pgvector)
- **Extensión:** pgvector para embeddings
- **Dimensiones:** 768 (Google text-embedding-004)

## 🗄️ Tablas

### 1. **courses**
Cursos creados por usuarios
- `id` (UUID)
- `user_id` (UUID) → FK a auth.users
- `course_name` (text)
- `description` (text)
- `created_at`, `updated_at`

### 2. **documents**
Documentos PDF subidos
- `id` (UUID)
- `user_id`, `course_id` (UUID)
- `file_name`, `file_url` (text)
- `status` (pending | processing | ready | error)
- `total_chunks` (int)

### 3. **document_chunks** (VECTORIAL)
Chunks de texto con embeddings
- `id` (UUID)
- `document_id` (UUID)
- `chunk_text` (text)
- `embedding` (vector 768)
- `metadata` (jsonb)

### 4. **chat_history**
Historial de conversaciones
- `id` (UUID)
- `user_id`, `course_id`, `document_id` (UUID)
- `role` (user | assistant | system)
- `content` (text)
- `tokens_used` (int)

## 🚀 Instalación

1. Ve a [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecciona tu proyecto
3. SQL Editor
4. Copia el contenido de `schema.sql`
5. Run

## 🔒 Seguridad

- ✅ Row Level Security (RLS) habilitado
- ✅ Políticas por usuario
- ✅ Solo acceso a datos propios

## 📚 Más Información

Ver documentación completa del proyecto.
