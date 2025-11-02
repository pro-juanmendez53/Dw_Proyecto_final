
-- 1. Habilitar extensión vectorial
create extension if not exists vector;

-- ============================================
-- 2. TABLAS
-- ============================================

-- Tabla: Cursos
create table public.courses (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null,
    course_name text not null,
    description text,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    
    foreign key (user_id) references auth.users(id) on delete cascade
);

-- Tabla: Documentos
create table public.documents (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null,
    course_id uuid not null,
    file_name text not null,
    file_url text not null,
    file_size bigint, -- Tamaño en bytes
    mime_type text default 'application/pdf',
    status text default 'pending' check (status in ('pending', 'processing', 'ready', 'error')),
    error_message text, -- Para debugging
    original_text text, -- OPCIONAL: puedes quitarlo si no lo necesitas
    total_chunks int default 0,
    created_at timestamp with time zone default now(),
    processed_at timestamp with time zone,
    
    foreign key (user_id) references auth.users(id) on delete cascade,
    foreign key (course_id) references public.courses(id) on delete cascade
);

-- Tabla: Chunks vectorizados
create table public.document_chunks (
    id uuid primary key default gen_random_uuid(),
    document_id uuid not null,
    chunk_index int not null,
    chunk_text text not null,
    embedding vector(768), -- text-embedding-ada-002 / text-embedding-3-small
    metadata jsonb, -- OPCIONAL: {page: 5, position: "top", tokens: 450}
    created_at timestamp with time zone default now(),
    
    foreign key (document_id) references public.documents(id) on delete cascade
);

-- Tabla: Historial de chat
create table public.chat_history (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null,
    course_id uuid, -- Puede ser null si es chat general
    document_id uuid, -- Puede ser null si no está vinculado a un doc específico
    role text not null check (role in ('user', 'assistant', 'system')),
    content text not null,
    tokens_used int, -- Para tracking de costos
    model_used text, -- Ej: "gpt-4", "gpt-3.5-turbo"
    created_at timestamp with time zone default now(),
    
    foreign key (user_id) references auth.users(id) on delete cascade,
    foreign key (course_id) references public.courses(id) on delete set null,
    foreign key (document_id) references public.documents(id) on delete set null
);

-- ============================================
-- 3. ÍNDICES PARA PERFORMANCE
-- ============================================

-- Índices relacionales
create index idx_courses_user_id on public.courses(user_id);
create index idx_documents_user_id on public.documents(user_id);
create index idx_documents_course_id on public.documents(course_id);
create index idx_documents_status on public.documents(status);
create index idx_document_chunks_document_id on public.document_chunks(document_id);
create index idx_chat_history_user_id on public.chat_history(user_id);
create index idx_chat_history_course_id on public.chat_history(course_id);

-- Índice vectorial (IVFFlat - bueno para empezar)
create index idx_document_chunks_embedding on public.document_chunks
using ivfflat (embedding vector_cosine_ops)
with (lists = 100);

-- NOTA: Si escala mucho, considera cambiar a HNSW:
-- create index idx_document_chunks_embedding on public.document_chunks
-- using hnsw (embedding vector_cosine_ops)
-- with (m = 16, ef_construction = 64);

-- ============================================
-- 4. FUNCIONES AUXILIARES
-- ============================================

-- Función para actualizar updated_at automáticamente
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

-- Trigger para courses
create trigger update_courses_updated_at
before update on public.courses
for each row
execute function public.update_updated_at_column();

-- ============================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================

alter table public.courses enable row level security;
alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.chat_history enable row level security;

-- ============================================
-- 6. POLÍTICAS DE SEGURIDAD
-- ============================================

-- ========== COURSES ==========
create policy "usuarios_ven_sus_propios_cursos" 
on public.courses for select 
using (auth.uid() = user_id);

create policy "usuarios_crean_sus_propios_cursos" 
on public.courses for insert 
with check (auth.uid() = user_id);

create policy "usuarios_actualizan_sus_propios_cursos" 
on public.courses for update 
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "usuarios_eliminan_sus_propios_cursos" 
on public.courses for delete 
using (auth.uid() = user_id);

-- ========== DOCUMENTS ==========
create policy "usuarios_ven_sus_propios_documentos" 
on public.documents for select 
using (auth.uid() = user_id);

create policy "usuarios_crean_sus_propios_documentos" 
on public.documents for insert 
with check (auth.uid() = user_id);

create policy "usuarios_actualizan_sus_propios_documentos" 
on public.documents for update 
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "usuarios_eliminan_sus_propios_documentos" 
on public.documents for delete 
using (auth.uid() = user_id);

-- ========== DOCUMENT_CHUNKS ==========
create policy "usuarios_ven_chunks_de_sus_documentos" 
on public.document_chunks for select 
using (
    document_id in (
        select id from public.documents where user_id = auth.uid()
    )
);

-- Para INSERT de chunks: normalmente lo hace el backend con service_role
-- Pero si necesitas que usuarios puedan insertar (no recomendado):
create policy "sistema_inserta_chunks" 
on public.document_chunks for insert 
with check (
    document_id in (
        select id from public.documents where user_id = auth.uid()
    )
);

-- ========== CHAT_HISTORY ==========
create policy "usuarios_ven_su_propio_historial" 
on public.chat_history for select 
using (auth.uid() = user_id);

create policy "usuarios_crean_sus_propios_mensajes" 
on public.chat_history for insert 
with check (auth.uid() = user_id);

create policy "usuarios_eliminan_su_propio_historial" 
on public.chat_history for delete 
using (auth.uid() = user_id);

-- ============================================
-- 7. FUNCIÓN PARA BÚSQUEDA VECTORIAL
-- ============================================

-- Función para buscar chunks similares (para usar desde tu backend)
create or replace function public.buscar_chunks_similares(
    query_embedding vector(768),
    usuario_id uuid,
    limite int default 5,
    umbral_similitud float default 0.5
)
returns table (
    chunk_id uuid,
    document_id uuid,
    chunk_text text,
    chunk_index int,
    similitud float
) as $$
begin
    return query
    select 
        dc.id as chunk_id,
        dc.document_id,
        dc.chunk_text,
        dc.chunk_index,
        1 - (dc.embedding <=> query_embedding) as similitud
    from public.document_chunks dc
    inner join public.documents d on d.id = dc.document_id
    where d.user_id = usuario_id
        and dc.embedding is not null
        and (1 - (dc.embedding <=> query_embedding)) >= umbral_similitud
    order by dc.embedding <=> query_embedding
    limit limite;
end;
$$ language plpgsql security definer;
