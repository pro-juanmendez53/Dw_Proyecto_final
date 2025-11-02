-- Script para agregar columnas faltantes en la tabla documents
-- Ejecutar este SQL en el SQL Editor de Supabase

-- Agregar columna file_path si no existe
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS file_path TEXT;

-- Agregar columna file_size si no existe
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS file_size BIGINT;

-- Agregar columna mime_type si no existe
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100) DEFAULT 'application/pdf';

-- Agregar columna error_message si no existe
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS error_message TEXT;

-- Verificar las columnas
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'documents'
ORDER BY ordinal_position;
