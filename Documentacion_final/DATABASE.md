# 📊 Documentación de Base de Datos - Sistema RAG Platform

> **Autor:** Arquitecto de Software & Analista de Sistemas  
> **Fecha:** Noviembre 2025  
> **Versión:** 1.0

---

## 📑 Índice

1. [Introducción](#introducción)
2. [Arquitectura de la Base de Datos](#arquitectura-de-la-base-de-datos)
3. [Diccionario de Datos](#diccionario-de-datos)
4. [Base de Datos Vectorial](#base-de-datos-vectorial)
5. [Sistema RAG (Retrieval-Augmented Generation)](#sistema-rag)
6. [Diagrama de Relaciones](#diagrama-de-relaciones)
7. [Casos de Uso Prácticos](#casos-de-uso-prácticos)
8. [Consideraciones de Seguridad](#consideraciones-de-seguridad)

---

## 🎯 Introducción

### ¿Qué es este sistema?

Este sistema es una **plataforma educativa inteligente** que permite a los usuarios:
- Organizar cursos y subir materiales de estudio (PDFs, documentos)
- Hacer preguntas sobre el contenido de esos documentos
- Recibir respuestas inteligentes generadas por IA, basadas específicamente en el contenido que subieron

**Analogía simple:** Imagina tener un asistente personal que lee todos tus libros y apuntes, y cuando le haces una pregunta, te responde citando exactamente las páginas relevantes de tus propios materiales.

### Tecnologías Utilizadas

- **PostgreSQL 15+**: Sistema de base de datos relacional
- **pgvector**: Extensión para almacenar y buscar vectores (embeddings)
- **Supabase**: Plataforma que proporciona PostgreSQL + autenticación + APIs automáticas

---

## 🏗️ Arquitectura de la Base de Datos

### Componentes Principales

```
┌─────────────────────────────────────────────────────────┐
│                    POSTGRESQL + PGVECTOR                 │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐        ┌──────────────┐              │
│  │   auth.users │        │   courses    │              │
│  │  (Usuarios)  │───────▶│   (Cursos)   │              │
│  └──────────────┘        └──────┬───────┘              │
│                                  │                       │
│                         ┌────────▼────────┐             │
│                         │   documents     │             │
│                         │  (Documentos)   │             │
│                         └────────┬────────┘             │
│                                  │                       │
│                    ┌─────────────▼─────────────┐        │
│                    │   document_chunks          │        │
│                    │  (Fragmentos + Vectores)   │        │
│                    └────────────────────────────┘        │
│                                                          │
│  ┌──────────────┐                                       │
│  │ chat_history │                                       │
│  │ (Historial)  │                                       │
│  └──────────────┘                                       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Flujo de Datos

1. **Usuario sube un documento** → Se guarda en `documents`
2. **Documento se divide en fragmentos** → Se crean registros en `document_chunks`
3. **Cada fragmento se convierte en vector** → Se almacena embedding en columna `embedding`
4. **Usuario hace una pregunta** → Sistema busca fragmentos similares usando vectores
5. **IA genera respuesta** → Se guarda en `chat_history`

---

## 📖 Diccionario de Datos

### 1️⃣ Tabla: `auth.users`

**Propósito:** Almacenar información de los usuarios registrados en la plataforma.

**Gestión:** Esta tabla es administrada automáticamente por Supabase Auth.

| Columna | Tipo | Descripción | Ejemplo |
|---------|------|-------------|---------|
| `id` | UUID | Identificador único del usuario | `e17c9abc-8720-41ff-b487-c29e8252a641` |
| `email` | VARCHAR | Correo electrónico del usuario | `estudiante@universidad.edu` |
| `encrypted_password` | TEXT | Contraseña encriptada | `$2a$10$...` (hash) |
| `created_at` | TIMESTAMP | Fecha de registro | `2025-11-01 10:30:00` |
| `last_sign_in_at` | TIMESTAMP | Último inicio de sesión | `2025-11-02 14:20:00` |

**Ejemplo de uso:** Cuando un estudiante se registra con su correo universitario, se crea un registro en esta tabla con sus credenciales encriptadas.

---

### 2️⃣ Tabla: `courses`

**Propósito:** Organizar los materiales de estudio en cursos temáticos.

**Relación:** Cada curso pertenece a un usuario. Un usuario puede tener múltiples cursos.

| Columna | Tipo | Descripción | Ejemplo |
|---------|------|-------------|---------|
| `id` | UUID | Identificador único del curso | `7deb0fdb-f212-4f4e-a113-5b7fc132f240` |
| `user_id` | UUID | Referencia al usuario propietario | `e17c9abc-8720-...` (FK → auth.users) |
| `course_name` | VARCHAR(255) | Nombre descriptivo del curso | `Cálculo Diferencial - Semestre 1` |
| `description` | TEXT | Descripción detallada (opcional) | `Material del curso de cálculo...` |
| `created_at` | TIMESTAMP | Fecha de creación del curso | `2025-11-01 11:00:00` |
| `updated_at` | TIMESTAMP | Última modificación | `2025-11-02 09:15:00` |

**Cascada:** Si se elimina un curso, todos sus documentos y chunks asociados también se eliminan automáticamente.

**Ejemplo de uso:** Un estudiante crea un curso llamado "Programación 2025" donde subirá todos los PDFs de sus clases.

---

### 3️⃣ Tabla: `documents`

**Propósito:** Registrar los archivos PDF/documentos subidos a cada curso.

**Relación:** Cada documento pertenece a un curso y a un usuario.

| Columna | Tipo | Descripción | Ejemplo |
|---------|------|-------------|---------|
| `id` | UUID | Identificador único del documento | `78bf7c01-9718-4fd7-bbba-86845d1a63b6` |
| `user_id` | UUID | Propietario del documento | `e17c9abc-8720-...` (FK → auth.users) |
| `course_id` | UUID | Curso al que pertenece | `7deb0fdb-f212-...` (FK → courses) |
| `file_name` | VARCHAR(500) | Nombre original del archivo | `tema3-derivadas.pdf` |
| `file_url` | TEXT | Ruta en el servidor donde se almacenó | `/uploads/documento-1234567890.pdf` |
| `file_size` | INTEGER | Tamaño en bytes | `245760` (240 KB) |
| `mime_type` | VARCHAR(100) | Tipo de archivo | `application/pdf` |
| `page_count` | INTEGER | Número de páginas (para PDFs) | `12` |
| `total_characters` | INTEGER | Total de caracteres extraídos | `15420` |
| `processing_status` | VARCHAR(50) | Estado del procesamiento | `completed` / `processing` / `failed` |
| `created_at` | TIMESTAMP | Fecha de subida | `2025-11-02 10:00:00` |

**Estados de procesamiento:**
- `processing`: El documento se está analizando y dividiendo en fragmentos
- `completed`: Procesamiento exitoso, listo para consultas
- `failed`: Error en el procesamiento

**Ejemplo de uso:** Un estudiante sube el PDF "Apuntes-Clase5.pdf" (3 páginas, 4500 caracteres). El sistema lo registra y comienza a procesarlo.

---

### 4️⃣ Tabla: `document_chunks` ⭐ **TABLA CENTRAL DEL RAG**

**Propósito:** Almacenar fragmentos de texto de los documentos junto con sus representaciones vectoriales (embeddings) para búsquedas semánticas.

**¿Por qué fragmentos?** Los documentos se dividen en partes pequeñas (chunks) porque:
- Las IAs tienen límite de texto que pueden procesar
- Facilita encontrar la información exacta relevante a una pregunta
- Mejora la precisión de las respuestas

**Relación:** Cada chunk pertenece a un documento específico.

| Columna | Tipo | Descripción | Ejemplo |
|---------|------|-------------|---------|
| `id` | UUID | Identificador único del fragmento | `a1b2c3d4-...` |
| `document_id` | UUID | Documento del que proviene | `78bf7c01-9718-...` (FK → documents) |
| `chunk_index` | INTEGER | Posición del fragmento en el documento | `0` (primer fragmento), `1`, `2`... |
| `chunk_text` | TEXT | Contenido textual del fragmento | `"La derivada de una función en un punto..."` |
| `chunk_size` | INTEGER | Número de caracteres | `850` |
| `embedding` | VECTOR(768) | ⭐ **Vector numérico de 768 dimensiones** | `[0.123, -0.456, 0.789, ...]` |
| `created_at` | TIMESTAMP | Fecha de creación | `2025-11-02 10:05:00` |

#### 🔑 **Campo Clave: `embedding` (Vector)**

**¿Qué es un embedding?**

Un embedding es una representación numérica del significado del texto. Es como convertir palabras en coordenadas matemáticas.

**Analogía:** Imagina que cada pedazo de texto es un punto en un espacio de 768 dimensiones. Textos con significados similares estarán cerca unos de otros, como ciudades en un mapa.

**Ejemplo visual simplificado (2D en realidad son 768D):**

```
              eje Y (dimensión 2)
                     ↑
                     |
         "cálculo"   •  • "derivadas"
                     |
         "álgebra" • |
                     |
    ─────────────────┼─────────────────→ eje X (dimensión 1)
                     |
              • "historia"
                     |
       • "literatura"
                     |
```

En este ejemplo simplificado, textos sobre matemáticas están agrupados, mientras que textos sobre humanidades están en otra área.

**Proceso de generación:**
1. Texto original: `"La derivada mide la tasa de cambio instantánea"`
2. Se envía a Google Gemini (modelo `text-embedding-004`)
3. Gemini devuelve un vector de 768 números: `[0.023, -0.145, 0.678, ..., 0.234]`
4. Este vector captura el "significado matemático" del texto

**Ejemplo de uso:** 
- El documento "Apuntes de Cálculo" tiene 5 páginas
- Se divide en 9 fragmentos (chunks)
- Cada fragmento tiene ~500 caracteres
- Chunk 0: "Introducción al concepto de derivada..." → Vector A
- Chunk 1: "Reglas de derivación: suma, producto..." → Vector B
- ...y así sucesivamente

---

### 5️⃣ Tabla: `chat_history`

**Propósito:** Registrar todas las conversaciones entre usuarios y la IA, manteniendo el contexto de preguntas y respuestas.

**Relación:** Cada mensaje está asociado a un usuario y opcionalmente a un curso.

| Columna | Tipo | Descripción | Ejemplo |
|---------|------|-------------|---------|
| `id` | UUID | Identificador único del mensaje | `f5e6d7c8-...` |
| `user_id` | UUID | Usuario que envió/recibió el mensaje | `e17c9abc-8720-...` (FK → auth.users) |
| `course_id` | UUID | Curso relacionado (puede ser NULL) | `7deb0fdb-f212-...` (FK → courses) |
| `role` | VARCHAR(20) | Rol del mensaje | `user` / `assistant` / `system` |
| `content` | TEXT | Contenido del mensaje | `"¿Qué es una derivada?"` |
| `model_used` | VARCHAR(100) | Modelo de IA utilizado (solo en respuestas) | `gemini-2.0-flash-exp` |
| `created_at` | TIMESTAMP | Fecha y hora del mensaje | `2025-11-02 14:30:00` |

#### **Roles de mensajes:**

- **`user`**: Pregunta hecha por el estudiante
- **`assistant`**: Respuesta generada por la IA
- **`system`**: Mensajes internos del sistema (opcional)

**Ejemplo de conversación:**

| ID | role | content | created_at |
|----|------|---------|------------|
| 1 | `user` | `"¿Qué es una derivada?"` | `14:30:00` |
| 2 | `assistant` | `"Según el documento 'Cálculo I', una derivada es la tasa de cambio instantánea..."` | `14:30:05` |
| 3 | `user` | `"Dame un ejemplo práctico"` | `14:31:00` |
| 4 | `assistant` | `"Un ejemplo del documento es: la velocidad es la derivada de la posición..."` | `14:31:08` |

**Comportamiento con eliminaciones:**
- Si se elimina el curso: `course_id` se pone en NULL, pero el historial se conserva
- Si se elimina el usuario: Todo su historial se elimina (CASCADE)

---

## 🧮 Base de Datos Vectorial

### ¿Qué es una Base de Datos Vectorial?

Una base de datos vectorial es un tipo especial de base de datos optimizada para almacenar y buscar **vectores** (arrays de números) en lugar de solo texto o números tradicionales.

### ¿Por qué usamos vectores?

**Problema tradicional:**
Si buscas con palabras clave, solo encuentras coincidencias exactas:
- Buscar "carro" NO encuentra "automóvil" ni "vehículo"
- Buscar "contento" NO encuentra "feliz" ni "alegre"

**Solución con vectores (búsqueda semántica):**
Los vectores capturan el **significado**, no solo las palabras:
- "carro", "automóvil", "vehículo" → Vectores muy similares
- "contento", "feliz", "alegre" → Vectores cercanos en el espacio

### Extensión pgvector

**pgvector** es una extensión de PostgreSQL que añade:
- Tipo de dato `VECTOR(n)` para almacenar arrays de números
- Funciones de similitud (coseno, euclidiana)
- Índices optimizados para búsquedas rápidas

**Instalación en la BD:**
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### Función de Búsqueda: `buscar_chunks_similares`

Esta es la función central que permite la búsqueda semántica:

**Firma:**
```sql
buscar_chunks_similares(
    query_embedding VECTOR(768),  -- Vector de la pregunta del usuario
    usuario_id UUID,              -- ID del usuario que pregunta
    limite INTEGER DEFAULT 5,     -- Cuántos resultados devolver
    umbral_similitud FLOAT DEFAULT 0.3  -- Mínima similitud requerida
)
```

**¿Qué hace?**
1. Compara el vector de la pregunta con todos los vectores de chunks del usuario
2. Calcula la similitud usando **similitud de coseno** (valores de 0 a 1)
3. Devuelve los chunks más similares (más relevantes)

**Ejemplo de uso:**

**Pregunta del usuario:** `"¿Cómo se calcula la derivada de x²?"`

**Proceso interno:**
1. Convertir pregunta a vector: `[0.234, -0.567, 0.123, ...]`
2. Comparar con todos los chunks:
   - Chunk A (sobre derivadas): Similitud = 0.87 ✅
   - Chunk B (sobre integrales): Similitud = 0.45 ✅
   - Chunk C (sobre historia): Similitud = 0.12 ❌
3. Devolver top 5 chunks con similitud > 0.30

**Resultado:**
```json
[
  {
    "chunk_text": "La regla de potencias establece que la derivada de x² es 2x...",
    "similitud": 0.87,
    "document_id": "78bf7c01-..."
  },
  {
    "chunk_text": "Ejemplos de derivadas: d/dx(x²) = 2x, d/dx(x³) = 3x²...",
    "similitud": 0.79,
    "document_id": "78bf7c01-..."
  }
]
```

### Ventajas de la Búsqueda Vectorial

✅ **Entiende sinónimos:** "automóvil" = "carro" = "vehículo"  
✅ **Entiende contexto:** "banco" (institución) vs "banco" (asiento)  
✅ **Multiidioma:** Puede relacionar conceptos en diferentes idiomas  
✅ **Conceptual:** Encuentra información relacionada aunque no use las mismas palabras  

---

## 🤖 Sistema RAG (Retrieval-Augmented Generation)

### ¿Qué es RAG?

**RAG** significa **Recuperación Aumentada de Generación**. Es una técnica que combina:

1. **Recuperación (Retrieval)**: Buscar información relevante en una base de datos
2. **Generación (Generation)**: Usar IA para crear respuestas basadas en esa información

**Analogía:** Es como cuando un estudiante:
1. Busca en sus apuntes las páginas relevantes a una pregunta (Retrieval)
2. Lee esas páginas y escribe su propia respuesta con sus palabras (Generation)

### ¿Por qué usar RAG?

**Problema sin RAG:**
- La IA solo sabe lo que aprendió durante su entrenamiento (hasta 2023, por ejemplo)
- No conoce TUS documentos específicos
- Puede inventar información ("alucinar")

**Solución con RAG:**
- La IA recibe el contenido exacto de TUS documentos
- Responde SOLO basándose en lo que proporcionaste
- Puede citar las fuentes específicas

### Flujo Completo del Sistema RAG

```
┌─────────────────────────────────────────────────────────────┐
│                    FASE 1: INDEXACIÓN                        │
│                    (Se hace una vez)                         │
└─────────────────────────────────────────────────────────────┘

1. Usuario sube PDF "Cálculo.pdf"
   ↓
2. Sistema extrae texto: "La derivada es... [5000 caracteres]"
   ↓
3. Divide en chunks: ["Chunk 1: La derivada...", "Chunk 2: Reglas..."]
   ↓
4. Genera embeddings con Gemini:
   Chunk 1 → Vector [0.23, -0.45, ...]
   Chunk 2 → Vector [0.67, 0.12, ...]
   ↓
5. Guarda en document_chunks con sus vectores


┌─────────────────────────────────────────────────────────────┐
│                    FASE 2: CONSULTA                          │
│                (Cada vez que el usuario pregunta)            │
└─────────────────────────────────────────────────────────────┘

1. Usuario pregunta: "¿Qué es una derivada?"
   ↓
2. Sistema convierte pregunta a vector:
   "¿Qué es una derivada?" → Vector [0.21, -0.43, ...]
   ↓
3. Búsqueda vectorial en BD:
   SELECT * FROM document_chunks
   WHERE similitud(embedding, vector_pregunta) > 0.3
   ORDER BY similitud DESC
   LIMIT 5
   ↓
4. Recupera top 5 chunks más relevantes:
   ┌─────────────────────────────────────────┐
   │ "La derivada es la tasa de cambio..."   │
   │ Similitud: 0.89                          │
   ├─────────────────────────────────────────┤
   │ "Ejemplo: derivada de x² es 2x..."      │
   │ Similitud: 0.82                          │
   └─────────────────────────────────────────┘
   ↓
5. Construye prompt para la IA:
   """
   CONTEXTO DE LOS DOCUMENTOS:
   [Chunk 1 texto completo]
   [Chunk 2 texto completo]
   ...
   
   PREGUNTA DEL USUARIO:
   ¿Qué es una derivada?
   
   INSTRUCCIONES:
   Responde SOLO basándote en el contexto proporcionado.
   """
   ↓
6. Envía a Gemini (gemini-2.0-flash-exp)
   ↓
7. Gemini genera respuesta:
   "Según los documentos proporcionados, una derivada es
   la tasa de cambio instantánea de una función. Por ejemplo,
   como se menciona en el material, la derivada de x² es 2x..."
   ↓
8. Guarda en chat_history:
   - Mensaje user: "¿Qué es una derivada?"
   - Mensaje assistant: [respuesta de Gemini]
   ↓
9. Muestra al usuario con fuentes:
   ┌──────────────────────────────────────────┐
   │ 🤖 Respuesta de IA                       │
   │ Según los documentos proporcionados...   │
   │                                          │
   │ 📚 Fuentes:                              │
   │ • Cálculo.pdf - Página 3 (87% relevante)│
   │ • Cálculo.pdf - Página 5 (82% relevante)│
   └──────────────────────────────────────────┘
```

### Componentes del Sistema RAG

#### 1. **Embedding Model** (Modelo de Embeddings)
- **Modelo usado:** `text-embedding-004` de Google
- **Función:** Convierte texto → vector de 768 números
- **Cuándo se usa:** Al procesar documentos y al hacer preguntas

#### 2. **Vector Database** (Base de Datos Vectorial)
- **Tecnología:** PostgreSQL + pgvector
- **Función:** Almacenar y buscar vectores eficientemente
- **Índice:** HNSW (Hierarchical Navigable Small World) para búsquedas rápidas

#### 3. **Retrieval Function** (Función de Recuperación)
- **Función SQL:** `buscar_chunks_similares()`
- **Función:** Encontrar los chunks más relevantes
- **Métrica:** Similitud de coseno (cosine similarity)

#### 4. **Generation Model** (Modelo Generador)
- **Modelo usado:** `gemini-2.0-flash-exp`
- **Función:** Leer contexto y generar respuesta natural
- **Ventaja:** Respuestas fluidas citando las fuentes

### Parámetros de Configuración RAG

| Parámetro | Valor | Descripción |
|-----------|-------|-------------|
| **Chunk Size** | ~500-1000 caracteres | Tamaño de cada fragmento de texto |
| **Chunk Overlap** | ~100 caracteres | Superposición entre chunks consecutivos |
| **Top K** | 5 | Número de chunks a recuperar |
| **Similarity Threshold** | 0.25-0.30 | Similitud mínima para considerar relevante |
| **Embedding Dimensions** | 768 | Dimensiones del vector |

### Ejemplo Práctico Completo

**Documento original (Cálculo.pdf):**
```
Página 1:
"La derivada de una función representa la tasa de cambio instantánea.
Es uno de los conceptos fundamentales del cálculo diferencial..."

Página 2:
"Para calcular derivadas, existen varias reglas:
- Regla de potencias: d/dx(xⁿ) = n·xⁿ⁻¹
- Regla de la suma: d/dx(f+g) = f' + g'..."
```

**Después del procesamiento:**

`document_chunks`:
| chunk_index | chunk_text | embedding |
|-------------|------------|-----------|
| 0 | "La derivada de una función representa..." | [0.234, -0.456, ...] |
| 1 | "Para calcular derivadas, existen..." | [0.567, 0.123, ...] |

**Usuario pregunta:** `"¿Cómo derivo x³?"`

**Sistema:**
1. Convierte pregunta a vector: `[0.512, 0.234, ...]`
2. Encuentra chunk más similar: Chunk 1 (similitud: 0.85)
3. Envía a IA:
```
CONTEXTO:
"Para calcular derivadas, existen varias reglas:
- Regla de potencias: d/dx(xⁿ) = n·xⁿ⁻¹..."

PREGUNTA: ¿Cómo derivo x³?
```

4. IA responde:
```
Según la regla de potencias mencionada en el documento,
para derivar x³ se aplica: d/dx(x³) = 3·x³⁻¹ = 3x²

Por lo tanto, la derivada de x³ es 3x².
```

---

## 📊 Diagrama de Relaciones

### Diagrama Entidad-Relación

```
┌─────────────────┐
│   auth.users    │
│                 │
│ • id (PK)       │
│ • email         │
│ • password      │
└────────┬────────┘
         │
         │ 1:N (un usuario → muchos cursos)
         │
         ▼
┌─────────────────┐
│    courses      │
│                 │
│ • id (PK)       │
│ • user_id (FK)  │───┐
│ • course_name   │   │
└────────┬────────┘   │
         │            │
         │ 1:N        │ 1:N (un usuario → muchos docs)
         │            │
         ▼            ▼
┌─────────────────────────┐
│      documents          │
│                         │
│ • id (PK)               │
│ • user_id (FK)          │
│ • course_id (FK)        │
│ • file_name             │
│ • processing_status     │
└────────┬────────────────┘
         │
         │ 1:N (un documento → muchos chunks)
         │
         ▼
┌─────────────────────────┐
│   document_chunks       │
│                         │
│ • id (PK)               │
│ • document_id (FK)      │
│ • chunk_text            │
│ • embedding VECTOR(768) │⭐ CLAVE PARA RAG
└─────────────────────────┘


┌─────────────────────────┐
│    chat_history         │
│                         │
│ • id (PK)               │
│ • user_id (FK)          │
│ • course_id (FK, NULL)  │
│ • role (user/assistant) │
│ • content               │
└─────────────────────────┘
```

### Restricciones de Integridad Referencial

| Relación | Acción al eliminar |
|----------|-------------------|
| `courses.user_id` → `auth.users.id` | CASCADE (elimina cursos) |
| `documents.user_id` → `auth.users.id` | CASCADE (elimina documentos) |
| `documents.course_id` → `courses.id` | CASCADE (elimina documentos) |
| `document_chunks.document_id` → `documents.id` | CASCADE (elimina chunks) |
| `chat_history.user_id` → `auth.users.id` | CASCADE (elimina historial) |
| `chat_history.course_id` → `courses.id` | SET NULL (conserva historial) |

---

## 🎯 Casos de Uso Prácticos

### Caso 1: Estudiante preparando un examen

**Escenario:**
María está estudiando para su examen de Cálculo y tiene 10 PDFs de clases.

**Flujo:**

1. **Organización:**
   ```sql
   -- María crea un curso
   INSERT INTO courses (user_id, course_name)
   VALUES ('maria-uuid', 'Cálculo - Parcial 2');
   ```

2. **Subida de materiales:**
   ```sql
   -- Sube 10 PDFs
   INSERT INTO documents (course_id, file_name, ...)
   VALUES ('curso-uuid', 'clase5-derivadas.pdf', ...);
   -- ... (10 veces)
   ```

3. **Procesamiento automático:**
   - Sistema divide cada PDF en ~8 chunks
   - Total: 80 chunks en `document_chunks`
   - Cada chunk con su vector de 768 dimensiones

4. **Estudio interactivo:**
   ```
   María: "¿Qué es la regla de la cadena?"
   
   Sistema busca en 80 chunks → Encuentra 5 relevantes
   
   IA: "Según la clase 7, la regla de la cadena establece
        que para derivar una función compuesta f(g(x))...
        
        📚 Fuentes:
        • clase7-derivadas-compuestas.pdf (Similitud: 92%)
        • clase5-derivadas.pdf (Similitud: 68%)"
   ```

5. **Historial persistente:**
   - Todas las preguntas y respuestas se guardan en `chat_history`
   - María puede revisar conversaciones anteriores

**Beneficio:** María puede estudiar haciendo preguntas naturales en lugar de buscar manualmente en 10 PDFs.

---

### Caso 2: Profesor creando material complementario

**Escenario:**
El profesor García quiere un asistente que responda dudas de sus alumnos basándose en su libro.

**Flujo:**

1. **Setup inicial:**
   - Crea curso "Física Cuántica 2025"
   - Sube su libro (PDF de 300 páginas)

2. **Procesamiento:**
   - 300 páginas → ~450 chunks
   - Cada chunk procesado con Gemini embedding
   - Total: 450 vectores en la base de datos

3. **Uso por estudiantes:**
   - 30 estudiantes pueden hacer preguntas simultáneamente
   - Cada búsqueda es sobre los mismos 450 chunks
   - Respuestas consistentes basadas en el libro oficial

4. **Análisis:**
   ```sql
   -- Ver preguntas más frecuentes
   SELECT content, COUNT(*) as veces
   FROM chat_history
   WHERE course_id = 'fisica-uuid' AND role = 'user'
   GROUP BY content
   ORDER BY veces DESC
   LIMIT 10;
   ```

**Beneficio:** El profesor identifica qué temas causan más dudas para reforzarlos en clase.

---

### Caso 3: Investigador analizando papers

**Escenario:**
Dr. López tiene 50 papers científicos y necesita encontrar información específica rápidamente.

**Flujo:**

1. **Biblioteca digital:**
   - Curso: "Literatura - Machine Learning 2024"
   - 50 papers (PDFs) subidos

2. **Base de conocimiento:**
   - 50 papers × ~20 chunks cada uno = 1000 chunks
   - 1000 vectores en la BD

3. **Consultas complejas:**
   ```
   Dr. López: "¿Qué papers mencionan attention mechanisms 
               en combinación con reinforcement learning?"
   
   Sistema:
   1. Vectoriza pregunta
   2. Busca en 1000 chunks
   3. Encuentra 15 chunks relevantes de 7 papers diferentes
   4. IA sintetiza: "Según los papers de Smith (2023) y 
      Zhang (2024), los attention mechanisms se han 
      aplicado exitosamente en..."
   
   📚 Fuentes: 7 papers citados con % de relevancia
   ```

4. **Seguimiento:**
   - Pregunta siguiente: "Explica más sobre el paper de Zhang"
   - Sistema mantiene contexto de la conversación anterior

**Beneficio:** Ahorra semanas de lectura manual, encuentra conexiones entre papers automáticamente.

---

## 🔒 Consideraciones de Seguridad

### 1. Row Level Security (RLS)

Todas las tablas implementan **RLS (Seguridad a Nivel de Fila)** de Supabase:

**Principio:** Cada usuario solo puede ver/modificar sus propios datos.

**Políticas implementadas:**

```sql
-- Ejemplo: Política para courses
CREATE POLICY "Users can view own courses"
ON courses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own courses"
ON courses FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own courses"
ON courses FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own courses"
ON courses FOR DELETE
USING (auth.uid() = user_id);
```

**Resultado:** María NO puede ver los cursos de Juan, ni Juan los de María.

### 2. Protección de Vectores

**Pregunta:** ¿Puede un usuario acceder a vectores de otro usuario?

**Respuesta:** NO, gracias a RLS:

```sql
-- Al buscar chunks, la función automáticamente filtra:
SELECT * FROM document_chunks
WHERE document_id IN (
  SELECT id FROM documents WHERE user_id = auth.uid()
);
```

### 3. Validación de Datos

**A nivel de BD:**
- `NOT NULL` en campos críticos (user_id, course_name, etc.)
- `CHECK` constraints para estados válidos
- Foreign Keys para integridad referencial

**A nivel de aplicación:**
- Validación de tipos de archivo (solo PDF, TXT, DOCX)
- Límites de tamaño de archivo
- Sanitización de inputs antes de guardar

### 4. Encriptación

- **Passwords:** Hasheadas con bcrypt (gestionado por Supabase Auth)
- **Conexión:** HTTPS/SSL en todas las comunicaciones
- **API Keys:** Almacenadas en variables de entorno, nunca en la BD

### 5. Auditoría

Todas las tablas tienen:
- `created_at`: Timestamp de creación
- `updated_at`: Timestamp de última modificación (donde aplique)

Permite rastrear:
- Cuándo se subió cada documento
- Cuándo se hizo cada pregunta
- Actividad de cada usuario

---

## 📈 Optimizaciones y Performance

### Índices Implementados

```sql
-- Índice vectorial HNSW para búsquedas rápidas
CREATE INDEX idx_chunks_embedding ON document_chunks
USING hnsw (embedding vector_cosine_ops);

-- Índices tradicionales para JOINs
CREATE INDEX idx_documents_course ON documents(course_id);
CREATE INDEX idx_documents_user ON documents(user_id);
CREATE INDEX idx_chunks_document ON document_chunks(document_id);
CREATE INDEX idx_chat_course ON chat_history(course_id);
CREATE INDEX idx_chat_user ON chat_history(user_id);
```

### Métricas de Performance

**Búsqueda vectorial:**
- Con 10,000 chunks: ~50-100ms
- Con 100,000 chunks: ~200-500ms

**Ventaja del índice HNSW:**
- Sin índice: O(n) - búsqueda lineal
- Con índice: O(log n) - búsqueda logarítmica

### Estrategias de Escalabilidad

1. **Particionamiento por usuario:**
   ```sql
   -- Posible particionamiento futuro
   CREATE TABLE document_chunks_user1 PARTITION OF document_chunks
   FOR VALUES FROM ('user1-uuid') TO ('user1-uuid');
   ```

2. **Caché de embeddings frecuentes:**
   - Preguntas comunes ya vectorizadas
   - Reduce llamadas a API de Gemini

3. **Paginación de resultados:**
   - Cargar historial en bloques de 20 mensajes
   - Cargar documentos en lotes de 10

---

## 🎓 Glosario Técnico

| Término | Definición Simple |
|---------|-------------------|
| **Vector** | Lista de números que representa el significado de un texto |
| **Embedding** | Sinónimo de vector; conversión de texto a números |
| **Similitud de Coseno** | Medida de qué tan parecidos son dos vectores (0 a 1) |
| **Chunk** | Fragmento pequeño de texto (parte de un documento) |
| **RAG** | Técnica que combina búsqueda en BD + generación de IA |
| **pgvector** | Extensión de PostgreSQL para trabajar con vectores |
| **HNSW** | Algoritmo de índice para búsquedas vectoriales rápidas |
| **UUID** | Identificador único universal (128 bits) |
| **FK (Foreign Key)** | Llave foránea que relaciona dos tablas |
| **RLS** | Seguridad a nivel de fila (cada usuario ve solo sus datos) |
| **Dimensionalidad** | Número de elementos en un vector (768 en este caso) |

---

## 📚 Referencias y Recursos

### Documentación Oficial

- **PostgreSQL**: https://www.postgresql.org/docs/
- **pgvector**: https://github.com/pgvector/pgvector
- **Supabase**: https://supabase.com/docs
- **Google Gemini**: https://ai.google.dev/docs

### Papers Académicos

- "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks" (Lewis et al., 2020)
- "Efficient and Robust Approximate Nearest Neighbor Search Using HNSW" (Malkov & Yashunin, 2018)

### Conceptos Clave

- **Similitud de Coseno**: Mide el ángulo entre dos vectores
  ```
  similitud = (A · B) / (||A|| × ||B||)
  Rango: -1 (opuestos) a 1 (idénticos)
  ```

- **Dimensiones de Embedding**: 768 es el estándar para modelos modernos
  - Más dimensiones = más precisión, pero más espacio y tiempo
  - Menos dimensiones = menos precisión, pero más rápido

---

## ✅ Checklist de Verificación del Sistema

### Para Desarrolladores

- [ ] Extensión `vector` instalada en PostgreSQL
- [ ] Todas las tablas tienen RLS habilitado
- [ ] Función `buscar_chunks_similares` creada y probada
- [ ] Índices HNSW creados en columnas `embedding`
- [ ] Foreign Keys configuradas con acciones CASCADE/SET NULL correctas
- [ ] Variables de entorno configuradas (API keys, URLs)

### Para Administradores

- [ ] Backups automáticos configurados
- [ ] Monitoreo de espacio en disco (vectores ocupan espacio)
- [ ] Límites de rate limiting en API configurados
- [ ] Logs de errores activos
- [ ] Métricas de performance monitoreadas

### Para Usuarios

- [ ] Cuenta creada y verificada
- [ ] Al menos un curso creado
- [ ] Documentos subidos y procesados (status: `completed`)
- [ ] Prueba de pregunta realizada con respuesta satisfactoria

---

## 🔄 Mantenimiento y Monitoreo

### Consultas Útiles para Administradores

**Ver estadísticas generales:**
```sql
-- Total de usuarios
SELECT COUNT(*) FROM auth.users;

-- Total de documentos procesados
SELECT COUNT(*) FROM documents WHERE processing_status = 'completed';

-- Total de chunks vectorizados
SELECT COUNT(*) FROM document_chunks;

-- Espacio usado por vectores
SELECT pg_size_pretty(pg_total_relation_size('document_chunks'));
```

**Detectar problemas:**
```sql
-- Documentos que fallaron al procesar
SELECT id, file_name, created_at
FROM documents
WHERE processing_status = 'failed'
ORDER BY created_at DESC;

-- Documentos sin chunks (problema de procesamiento)
SELECT d.id, d.file_name
FROM documents d
LEFT JOIN document_chunks dc ON d.id = dc.document_id
WHERE dc.id IS NULL AND d.processing_status = 'completed';
```

**Performance:**
```sql
-- Usuarios más activos
SELECT u.email, COUNT(ch.id) as mensajes
FROM auth.users u
JOIN chat_history ch ON u.id = ch.user_id
GROUP BY u.email
ORDER BY mensajes DESC
LIMIT 10;

-- Cursos con más documentos
SELECT c.course_name, COUNT(d.id) as total_docs
FROM courses c
JOIN documents d ON c.id = d.course_id
GROUP BY c.course_name
ORDER BY total_docs DESC;
```

---

## 🚀 Próximos Pasos y Mejoras Futuras

### Mejoras Planificadas

1. **Chunking Inteligente:**
   - Dividir por párrafos semánticos, no solo por tamaño
   - Respetar límites de oraciones

2. **Embeddings Multimodales:**
   - Soportar imágenes en documentos
   - Generar embeddings de diagramas y gráficos

3. **Re-ranking:**
   - Segunda pasada de filtrado de chunks con modelo especializado
   - Mejora precisión de resultados

4. **Caché Semántico:**
   - Guardar embeddings de preguntas frecuentes
   - Evitar re-vectorizar la misma pregunta

5. **Analytics Dashboard:**
   - Visualización de temas más consultados
   - Grafo de relaciones entre conceptos

---

## 📞 Soporte y Contacto

Para consultas sobre la arquitectura de la base de datos:

**Documentación Interna:**
- Ver: `/Documentacion_final/BACKEND.md` (próximamente)
- Ver: `/Documentacion_final/FRONTEND.md` (próximamente)

**Logs del Sistema:**
- Backend: Consola de servidor Node.js
- Supabase: Dashboard → Logs → Database

---

## 📝 Notas Finales

### Decisiones de Diseño Importantes

1. **¿Por qué 768 dimensiones?**
   - Estándar del modelo `text-embedding-004` de Google
   - Balance entre precisión y eficiencia

2. **¿Por qué chunks de ~500-1000 caracteres?**
   - Suficiente contexto para ser informativo
   - No demasiado grande para que la búsqueda sea precisa

3. **¿Por qué similitud de coseno y no euclidiana?**
   - Coseno mide dirección, no magnitud
   - Más robusto para textos de diferentes longitudes

4. **¿Por qué guardar texto además de vectores?**
   - Necesario para mostrar resultados al usuario
   - La IA necesita leer el texto, no solo los vectores

### Limitaciones Actuales

- **Idioma:** Optimizado para español/inglés
- **Tipos de archivo:** PDF, TXT, DOCX (no imágenes/audio)
- **Tamaño máximo:** ~10MB por documento (configurable)
- **Concurrencia:** ~100 usuarios simultáneos (escalable)

---

**Documento creado por:** Equipo de Arquitectura de Software  
**Última actualización:** Noviembre 2025  
**Versión del sistema:** 1.0  
**Estado:** Producción ✅

---

