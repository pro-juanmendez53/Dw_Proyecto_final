/**
 * Servicio de Embeddings
 * Genera vectores de embeddings usando Google AI
 */

import { embeddingModel } from './gemini/client.js';

/**
 * Genera embedding para un texto usando Google AI
 * @param {string} text - Texto a convertir en embedding
 * @returns {Promise<number[]>} Vector de 768 dimensiones
 */
export async function generateEmbedding(text) {
  try {
    // Si el modelo no está disponible, retornar vector dummy
    if (!embeddingModel) {
      console.warn('⚠️ Modelo de embeddings no disponible, usando vector dummy');
      return generateDummyEmbedding();
    }

    // Generar embedding con Google AI
    const result = await embeddingModel.embedContent(text);
    const embedding = result.embedding.values;

    // Validar dimensiones (text-embedding-004 = 768)
    if (embedding.length !== 768) {
      throw new Error(`Embedding inválido: esperado 768 dimensiones, recibido ${embedding.length}`);
    }

    return embedding;
  } catch (error) {
    console.error('Error al generar embedding:', error);
    throw new Error(`No se pudo generar embedding: ${error.message}`);
  }
}

/**
 * Genera embeddings para múltiples textos en batch
 * @param {string[]} texts - Array de textos
 * @returns {Promise<number[][]>} Array de vectores
 */
export async function generateEmbeddingsBatch(texts) {
  try {
    if (!embeddingModel) {
      console.warn('⚠️ Modelo de embeddings no disponible, usando vectores dummy');
      return texts.map(() => generateDummyEmbedding());
    }

    // Procesar en paralelo con límite de concurrencia
    const batchSize = 5;
    const results = [];

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(text => generateEmbedding(text))
      );
      results.push(...batchResults);
      
      console.log(`📊 Procesados ${Math.min(i + batchSize, texts.length)}/${texts.length} embeddings`);
    }

    return results;
  } catch (error) {
    console.error('Error al generar embeddings batch:', error);
    throw error;
  }
}

/**
 * Genera un vector dummy de 768 dimensiones (para desarrollo sin API key)
 * NOTA: Esto NO funciona para búsqueda semántica real
 * @returns {number[]} Vector de 768 ceros
 */
function generateDummyEmbedding() {
  // Vector de ceros (placeholder)
  return new Array(768).fill(0);
}

/**
 * Valida que un embedding tenga el formato correcto
 * @param {number[]} embedding - Vector a validar
 * @returns {boolean} true si es válido
 */
export function isValidEmbedding(embedding) {
  if (!Array.isArray(embedding)) return false;
  if (embedding.length !== 768) return false;
  if (!embedding.every(n => typeof n === 'number' && !isNaN(n))) return false;
  return true;
}
