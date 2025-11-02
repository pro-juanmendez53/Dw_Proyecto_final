/**
 * Servicio de Búsqueda Semántica
 * Realiza búsquedas vectoriales en la base de datos
 */

import { supabase } from './supabase/client.js';
import { generateEmbedding } from './embeddingsService.js';
import { config } from '../config/config.js';

/**
 * Busca chunks similares a una consulta usando búsqueda vectorial
 * @param {string} query - Pregunta del usuario
 * @param {string} courseId - ID del curso (opcional, null para buscar en todos)
 * @param {number} limit - Número máximo de chunks a retornar
 * @param {number} threshold - Umbral de similitud mínimo (0-1)
 * @returns {Promise<Array>} Array de chunks similares con sus similitudes
 */
export async function searchSimilarChunks(query, courseId = null, limit = null, threshold = 0.5) {
  try {
    // 1. Generar embedding de la consulta
    console.log(`🔍 Buscando chunks similares para: "${query.substring(0, 50)}..."`);
    const queryEmbedding = await generateEmbedding(query);

    // 2. Usar límite de configuración si no se especifica
    const maxChunks = limit || config.rag.maxChunksRetrieved;

    // 3. Llamar a la función SQL de búsqueda vectorial
    const { data, error } = await supabase.rpc('buscar_chunks_similares', {
      query_embedding: queryEmbedding,
      match_course_id: courseId,
      match_count: maxChunks,
      similarity_threshold: threshold
    });

    if (error) {
      console.error('Error en búsqueda vectorial:', error);
      throw error;
    }

    console.log(`✅ Encontrados ${data.length} chunks relevantes`);

    // 4. Enriquecer resultados con información del documento
    const enrichedResults = await enrichChunksWithDocumentInfo(data);

    return enrichedResults;

  } catch (error) {
    console.error('Error al buscar chunks similares:', error);
    throw new Error(`No se pudo realizar la búsqueda: ${error.message}`);
  }
}

/**
 * Enriquece los chunks con información del documento
 * @param {Array} chunks - Chunks encontrados
 * @returns {Promise<Array>} Chunks con información adicional
 */
async function enrichChunksWithDocumentInfo(chunks) {
  if (!chunks || chunks.length === 0) return [];

  try {
    // Obtener IDs únicos de documentos
    const documentIds = [...new Set(chunks.map(c => c.document_id))];

    // Buscar información de documentos
    const { data: documents, error } = await supabase
      .from('documents')
      .select('id, title, file_name')
      .in('id', documentIds);

    if (error) throw error;

    // Crear mapa de documentos
    const docMap = {};
    documents.forEach(doc => {
      docMap[doc.id] = doc;
    });

    // Enriquecer chunks
    return chunks.map(chunk => ({
      ...chunk,
      document_title: docMap[chunk.document_id]?.title || 'Documento desconocido',
      document_filename: docMap[chunk.document_id]?.file_name || '',
    }));

  } catch (error) {
    console.error('Error al enriquecer chunks:', error);
    // Si falla, retornar chunks sin enriquecer
    return chunks;
  }
}

/**
 * Construye el contexto para el prompt de IA a partir de chunks
 * @param {Array} chunks - Chunks encontrados
 * @returns {string} Contexto formateado
 */
export function buildContextFromChunks(chunks) {
  if (!chunks || chunks.length === 0) {
    return 'No se encontró información relevante en los documentos.';
  }

  let context = 'Información relevante de los documentos:\n\n';

  chunks.forEach((chunk, index) => {
    context += `--- Fragmento ${index + 1} (de "${chunk.document_title || 'documento'}") ---\n`;
    context += `${chunk.chunk_text}\n`;
    context += `(Relevancia: ${(chunk.similarity * 100).toFixed(1)}%)\n\n`;
  });

  return context;
}

/**
 * Valida si hay suficiente contexto relevante
 * @param {Array} chunks - Chunks encontrados
 * @param {number} minSimilarity - Similitud mínima aceptable
 * @returns {boolean} true si hay contexto suficiente
 */
export function hasRelevantContext(chunks, minSimilarity = 0.5) {
  if (!chunks || chunks.length === 0) return false;
  
  // Al menos un chunk debe superar el umbral
  return chunks.some(chunk => chunk.similarity >= minSimilarity);
}
