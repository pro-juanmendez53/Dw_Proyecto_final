/**
 * Servicio de Procesamiento de PDFs
 * Extrae texto y genera chunks para RAG
 */

import pdf from 'pdf-parse';
import fs from 'fs/promises';
import { config } from '../config/config.js';

/**
 * Extrae texto completo de un archivo PDF
 * @param {string} filePath - Ruta del archivo PDF
 * @returns {Promise<string>} Texto extraído
 */
export async function extractTextFromPDF(filePath) {
  try {
    // Leer archivo
    const dataBuffer = await fs.readFile(filePath);
    
    // Parsear PDF
    const data = await pdf(dataBuffer);
    
    console.log(`📄 PDF procesado: ${data.numpages} páginas, ${data.text.length} caracteres`);
    
    return data.text;
  } catch (error) {
    console.error('Error al extraer texto del PDF:', error);
    throw new Error(`No se pudo leer el archivo PDF: ${error.message}`);
  }
}

/**
 * Divide texto en chunks con overlap
 * @param {string} text - Texto completo a dividir
 * @param {number} chunkSize - Tamaño de cada chunk (default: 500)
 * @param {number} overlap - Overlap entre chunks (default: 100)
 * @returns {Array<{content: string, index: number}>} Array de chunks
 */
export function splitTextIntoChunks(text, chunkSize = 500, overlap = 100) {
  const chunks = [];
  let startIndex = 0;
  let chunkIndex = 0;

  // Limpiar texto (eliminar espacios múltiples, saltos de línea excesivos)
  const cleanText = text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();

  while (startIndex < cleanText.length) {
    // Extraer chunk
    let endIndex = startIndex + chunkSize;
    
    // Si no es el último chunk, intentar cortar en un espacio
    if (endIndex < cleanText.length) {
      // Buscar el último espacio dentro del rango
      const lastSpace = cleanText.lastIndexOf(' ', endIndex);
      if (lastSpace > startIndex) {
        endIndex = lastSpace;
      }
    }

    // Extraer el chunk
    const content = cleanText.slice(startIndex, endIndex).trim();
    
    if (content.length > 0) {
      chunks.push({
        content,
        index: chunkIndex
      });
      chunkIndex++;
    }

    // Mover índice con overlap
    startIndex = endIndex - overlap;
    
    // Si el overlap nos deja en el mismo lugar, avanzar al menos 1 carácter
    if (startIndex <= chunks[chunks.length - 1]?.content.length + startIndex) {
      startIndex = endIndex;
    }
  }

  console.log(`✂️ Texto dividido en ${chunks.length} chunks`);
  
  return chunks;
}

/**
 * Procesa un PDF completo: extrae texto y genera chunks
 * @param {string} filePath - Ruta del archivo PDF
 * @returns {Promise<Array<{content: string, index: number}>>} Array de chunks
 */
export async function processPDF(filePath) {
  try {
    // Extraer texto
    const text = await extractTextFromPDF(filePath);
    
    if (!text || text.trim().length === 0) {
      throw new Error('El PDF no contiene texto extraíble');
    }

    // Dividir en chunks usando configuración
    const chunks = splitTextIntoChunks(
      text,
      config.rag.chunkSize,
      config.rag.chunkOverlap
    );

    if (chunks.length === 0) {
      throw new Error('No se generaron chunks del documento');
    }

    return chunks;
  } catch (error) {
    console.error('Error al procesar PDF:', error);
    throw error;
  }
}

/**
 * Calcula metadata útil de un chunk
 * @param {string} content - Contenido del chunk
 * @param {number} index - Índice del chunk
 * @param {string} documentTitle - Título del documento
 * @returns {Object} Metadata del chunk
 */
export function generateChunkMetadata(content, index, documentTitle) {
  return {
    chunk_index: index,
    char_count: content.length,
    word_count: content.split(/\s+/).length,
    document_title: documentTitle,
    preview: content.substring(0, 100) + (content.length > 100 ? '...' : '')
  };
}
