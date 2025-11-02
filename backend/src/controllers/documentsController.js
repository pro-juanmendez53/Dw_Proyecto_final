/**
 * Controlador de Documentos
 * CRUD para gestionar PDFs y su procesamiento
 */

import { supabase } from '../services/supabase/client.js';
import fs from 'fs/promises';
import path from 'path';
import { processPDF, generateChunkMetadata } from '../services/pdfProcessor.js';
import { generateEmbeddingsBatch } from '../services/embeddingsService.js';

/**
 * GET /api/documents
 * Listar todos los documentos del usuario (opcionalmente filtrado por curso)
 */
export async function listDocuments(req, res) {
  try {
    const userId = req.user.id;
    const { course_id } = req.query;

    let query = supabase
      .from('documents')
      .select(`
        *,
        courses (
          id,
          course_name
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    // Filtrar por curso si se proporciona
    if (course_id) {
      query = query.eq('course_id', course_id);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.status(200).json({
      success: true,
      data: data,
      count: data.length
    });

  } catch (error) {
    console.error('Error al listar documentos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener documentos',
      message: error.message
    });
  }
}

/**
 * POST /api/documents/upload
 * Subir un nuevo documento PDF
 */
export async function uploadDocument(req, res) {
  try {
    const userId = req.user.id;
    const { course_id, title } = req.body;
    const file = req.file;

    // Validar que se subió un archivo
    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'Archivo requerido',
        message: 'Debes subir un archivo PDF'
      });
    }

    // Validar curso_id
    if (!course_id) {
      // Eliminar archivo si la validación falla
      await fs.unlink(file.path);
      return res.status(400).json({
        success: false,
        error: 'Datos incompletos',
        message: 'El curso es obligatorio'
      });
    }

    // Verificar que el curso pertenece al usuario
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id')
      .eq('id', course_id)
      .eq('user_id', userId)
      .single();

    if (courseError || !course) {
      await fs.unlink(file.path);
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado',
        message: 'El curso no existe o no tienes permiso para usarlo'
      });
    }

    // Insertar documento en la base de datos
    const { data: document, error: dbError } = await supabase
      .from('documents')
      .insert({
        user_id: userId,
        course_id: course_id,
        file_name: title?.trim() || file.originalname,
        file_url: file.path,
        file_size: file.size,
        mime_type: file.mimetype,
        status: 'pending' // Pendiente de procesamiento
      })
      .select()
      .single();

    if (dbError) {
      await fs.unlink(file.path);
      throw dbError;
    }

    // Iniciar procesamiento automático en segundo plano
    // No esperamos a que termine para responder al usuario
    processDocumentInBackground(document.id, userId, document.file_name, document.file_url)
      .catch(err => {
        console.error('Error en procesamiento automático:', err);
      });

    res.status(201).json({
      success: true,
      data: document,
      message: 'Documento subido exitosamente. El procesamiento se iniciará automáticamente.'
    });

  } catch (error) {
    console.error('Error al subir documento:', error);
    
    // Limpiar archivo si existe
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error al eliminar archivo:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      error: 'Error al subir documento',
      message: error.message
    });
  }
}

/**
 * GET /api/documents/:id
 * Obtener un documento por ID
 */
export async function getDocumentById(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { data, error } = await supabase
      .from('documents')
      .select(`
        *,
        courses (
          id,
          name
        )
      `)
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Documento no encontrado',
          message: 'El documento no existe o no tienes permiso para acceder'
        });
      }
      throw error;
    }

    res.status(200).json({
      success: true,
      data: data
    });

  } catch (error) {
    console.error('Error al obtener documento:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener documento',
      message: error.message
    });
  }
}

/**
 * PUT /api/documents/:id
 * Actualizar información de un documento (solo nombre de archivo)
 */
export async function updateDocument(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title } = req.body;

    // Validación
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        message: 'El título es obligatorio'
      });
    }

    // Actualizar documento
    const { data, error } = await supabase
      .from('documents')
      .update({
        file_name: title.trim()
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Documento no encontrado',
          message: 'El documento no existe o no tienes permiso para modificarlo'
        });
      }
      throw error;
    }

    res.status(200).json({
      success: true,
      data: data,
      message: 'Documento actualizado exitosamente'
    });

  } catch (error) {
    console.error('Error al actualizar documento:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar documento',
      message: error.message
    });
  }
}

/**
 * DELETE /api/documents/:id
 * Eliminar un documento (archivo y registros de BD)
 */
export async function deleteDocument(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Obtener información del documento antes de eliminar
    const { data: document, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Documento no encontrado',
          message: 'El documento no existe o no tienes permiso para eliminarlo'
        });
      }
      throw fetchError;
    }

    // Eliminar chunks asociados primero (CASCADE debería hacerlo, pero por seguridad)
    await supabase
      .from('document_chunks')
      .delete()
      .eq('document_id', id);

    // Eliminar documento de la base de datos
    const { error: deleteError } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (deleteError) throw deleteError;

    // Eliminar archivo físico del servidor
    if (document.file_url) {
      try {
        await fs.unlink(document.file_url);
        console.log('✅ Archivo eliminado:', document.file_url);
      } catch (fileError) {
        console.error('⚠️ Error al eliminar archivo físico:', fileError);
        // No lanzar error, el documento ya fue eliminado de la BD
      }
    }

    res.status(200).json({
      success: true,
      data: document,
      message: 'Documento eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar documento:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar documento',
      message: error.message
    });
  }
}

/**
 * GET /api/documents/:id/chunks
 * Obtener todos los chunks procesados de un documento
 */
export async function getDocumentChunks(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Verificar que el documento pertenece al usuario
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select('id')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (docError || !document) {
      return res.status(404).json({
        success: false,
        error: 'Documento no encontrado',
        message: 'El documento no existe o no tienes permiso para acceder'
      });
    }

    // Obtener chunks
    const { data: chunks, error: chunksError } = await supabase
      .from('document_chunks')
      .select('id, chunk_index, content, metadata, created_at')
      .eq('document_id', id)
      .order('chunk_index', { ascending: true });

    if (chunksError) throw chunksError;

    res.status(200).json({
      success: true,
      data: chunks,
      count: chunks.length
    });

  } catch (error) {
    console.error('Error al obtener chunks:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener chunks',
      message: error.message
    });
  }
}

/**
 * POST /api/documents/:id/process
 * Procesa un documento: extrae texto, genera chunks y embeddings
 */
export async function processDocument(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Obtener documento
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (docError || !document) {
      return res.status(404).json({
        success: false,
        error: 'Documento no encontrado',
        message: 'El documento no existe o no tienes permiso para procesarlo'
      });
    }

    // Verificar que el documento esté pendiente o con error
    if (document.status === 'processed') {
      return res.status(400).json({
        success: false,
        error: 'Documento ya procesado',
        message: 'Este documento ya fue procesado exitosamente'
      });
    }

    // Actualizar estado a "processing"
    await supabase
      .from('documents')
      .update({ status: 'processing' })
      .eq('id', id);

    console.log(`\n🔄 Iniciando procesamiento de documento: ${document.title}`);
    console.log(`📁 Archivo: ${document.file_url}`);

    // 1. Extraer texto y generar chunks
    const chunks = await processPDF(document.file_url);
    console.log(`✅ Generados ${chunks.length} chunks`);

    // 2. Generar embeddings para todos los chunks
    console.log('🧠 Generando embeddings...');
    const chunkTexts = chunks.map(c => c.content);
    const embeddings = await generateEmbeddingsBatch(chunkTexts);
    console.log('✅ Embeddings generados');

    // 3. Preparar datos para inserción
    const chunksToInsert = chunks.map((chunk, index) => ({
      document_id: id,
      chunk_index: chunk.index,
      chunk_text: chunk.content,
      embedding: embeddings[index],
      metadata: generateChunkMetadata(chunk.content, chunk.index, document.file_name)
    }));

    // 4. Insertar chunks en la base de datos
    const { error: insertError } = await supabase
      .from('document_chunks')
      .insert(chunksToInsert);

    if (insertError) {
      console.error('Error al insertar chunks:', insertError);
      
      // Actualizar estado a error
      await supabase
        .from('documents')
        .update({ status: 'error' })
        .eq('id', id);

      throw insertError;
    }

    console.log('✅ Chunks guardados en base de datos');

    // 5. Actualizar estado del documento a "processed"
    const { data: updatedDoc, error: updateError } = await supabase
      .from('documents')
      .update({ status: 'processed' })
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    console.log(`✅ Documento procesado exitosamente\n`);

    res.status(200).json({
      success: true,
      data: {
        document: updatedDoc,
        chunks_count: chunks.length,
        processing_summary: {
          total_chunks: chunks.length,
          total_characters: chunkTexts.join('').length,
          embeddings_generated: embeddings.length
        }
      },
      message: 'Documento procesado exitosamente'
    });

  } catch (error) {
    console.error('❌ Error al procesar documento:', error);

    // Intentar actualizar estado a error
    try {
      await supabase
        .from('documents')
        .update({ status: 'error' })
        .eq('id', req.params.id);
    } catch (updateError) {
      console.error('Error al actualizar estado:', updateError);
    }

    res.status(500).json({
      success: false,
      error: 'Error al procesar documento',
      message: error.message
    });
  }
}

/**
 * Función auxiliar para procesar documento en segundo plano
 * @param {string} documentId - ID del documento
 * @param {string} userId - ID del usuario (para validación)
 * @param {string} title - Título del documento
 * @param {string} filePath - Ruta del archivo
 */
async function processDocumentInBackground(documentId, userId, title, filePath) {
  try {
    console.log(`\n🔄 [Background] Iniciando procesamiento de: ${title}`);

    // Actualizar estado a processing
    await supabase
      .from('documents')
      .update({ status: 'processing' })
      .eq('id', documentId);

    // 1. Extraer texto y generar chunks
    const chunks = await processPDF(filePath);
    console.log(`✅ [Background] Generados ${chunks.length} chunks`);

    // 2. Generar embeddings
    console.log('🧠 [Background] Generando embeddings...');
    const chunkTexts = chunks.map(c => c.content);
    const embeddings = await generateEmbeddingsBatch(chunkTexts);
    console.log('✅ [Background] Embeddings generados');

    // 3. Preparar datos
    const chunksToInsert = chunks.map((chunk, index) => ({
      document_id: documentId,
      chunk_index: chunk.index,
      chunk_text: chunk.content,
      embedding: embeddings[index],
      metadata: generateChunkMetadata(chunk.content, chunk.index, title)
    }));

    // 4. Insertar chunks
    const { error: insertError } = await supabase
      .from('document_chunks')
      .insert(chunksToInsert);

    if (insertError) throw insertError;

    // 5. Actualizar estado a processed
    await supabase
      .from('documents')
      .update({ status: 'processed' })
      .eq('id', documentId);

    console.log(`✅ [Background] Documento ${title} procesado exitosamente\n`);

  } catch (error) {
    console.error(`❌ [Background] Error al procesar ${title}:`, error);

    // Actualizar estado a error
    await supabase
      .from('documents')
      .update({ status: 'error' })
      .eq('id', documentId)
      .catch(err => console.error('Error al actualizar estado:', err));
  }
}
