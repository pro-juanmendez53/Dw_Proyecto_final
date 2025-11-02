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
 * @param {string} userId - ID del usuario
 * @returns {Promise<Array>} Array de chunks similares con sus similitudes
 */
export async function searchSimilarChunks(query, courseId = null, limit = null, threshold = 0.5, userId = null) {
  try {
    // 1. Generar embedding de la consulta
    console.log(`🔍 Buscando chunks similares para: "${query.substring(0, 50)}..."`);
    const queryEmbedding = await generateEmbedding(query);

    // 2. Usar límite de configuración si no se especifica
    const maxChunks = limit || config.rag.maxChunksRetrieved;

    // 3. Llamar a la función SQL de búsqueda vectorial
    // Nota: la función espera (query_embedding, usuario_id, limite, umbral_similitud)
    const { data, error } = await supabase.rpc('buscar_chunks_similares', {
      query_embedding: queryEmbedding,
      usuario_id: userId,
      limite: maxChunks,
      umbral_similitud: threshold
    });

    if (error) {
      console.error('Error en búsqueda vectorial:', error);
      throw error;
    }

    console.log(`✅ Encontrados ${data.length} chunks relevantes`);

    // 4. Si se especificó courseId, filtrar solo chunks de ese curso
    let filteredData = data;
    if (courseId) {
      const { data: courseDocuments } = await supabase
        .from('documents')
        .select('id')
        .eq('course_id', courseId);
      
      const courseDocIds = courseDocuments.map(d => d.id);
      filteredData = data.filter(chunk => courseDocIds.includes(chunk.document_id));
      console.log(`📚 Filtrados a ${filteredData.length} chunks del curso especificado`);
    }

    // 5. Enriquecer resultados con información del documento
    const enrichedResults = await enrichChunksWithDocumentInfo(filteredData);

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
      .select('id, file_name')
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
      document_title: docMap[chunk.document_id]?.file_name || 'Documento desconocido',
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
    const similarity = chunk.similitud || chunk.similarity || 0;
    context += `--- Fragmento ${index + 1} (de "${chunk.document_title || 'documento'}") ---\n`;
    context += `${chunk.chunk_text}\n`;
    context += `(Relevancia: ${(similarity * 100).toFixed(1)}%)\n\n`;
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
  // Nota: la función de base de datos devuelve 'similitud' en español
  return chunks.some(chunk => (chunk.similitud || chunk.similarity) >= minSimilarity);
}
