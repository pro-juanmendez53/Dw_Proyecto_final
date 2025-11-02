/**
 * Controlador de Chat
 * Maneja las conversaciones con IA usando RAG
 */

import { supabase } from '../services/supabase/client.js';
import { searchSimilarChunks } from '../services/searchService.js';
import { generateAIResponse, validateQuestion } from '../services/chatService.js';

/**
 * POST /api/chat
 * Envía una pregunta y recibe respuesta con RAG
 */
export async function sendMessage(req, res) {
  try {
    const userId = req.user.id;
    const { message, course_id } = req.body;

    // Validar pregunta
    const validation = validateQuestion(message);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Pregunta inválida',
        message: validation.error
      });
    }

    const userQuestion = validation.question;

    // Validar que el curso pertenece al usuario (si se especifica)
    if (course_id) {
      const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('id')
        .eq('id', course_id)
        .eq('user_id', userId)
        .single();

      if (courseError || !course) {
        return res.status(404).json({
          success: false,
          error: 'Curso no encontrado',
          message: 'El curso no existe o no tienes permiso para acceder'
        });
      }
    }

    console.log(`\n💬 Nueva pregunta de usuario: "${userQuestion}"`);
    if (course_id) {
      console.log(`📚 Curso específico: ${course_id}`);
    }

    // 1. Buscar chunks relevantes usando RAG
    const relevantChunks = await searchSimilarChunks(
      userQuestion,
      course_id,
      5, // Máximo 5 chunks
      0.3 // Umbral de similitud más bajo para ser inclusivo
    );

    console.log(`📊 Chunks recuperados: ${relevantChunks.length}`);

    // 2. Obtener historial reciente de conversación (opcional)
    const { data: recentHistory } = await supabase
      .from('chat_history')
      .select('user_message, ai_response')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(3);

    // 3. Generar respuesta con IA
    const aiResponse = await generateAIResponse(
      userQuestion,
      relevantChunks,
      recentHistory?.reverse() || []
    );

    // 4. Guardar en historial de chat
    const { data: chatRecord, error: saveError } = await supabase
      .from('chat_history')
      .insert({
        user_id: userId,
        course_id: course_id || null,
        user_message: userQuestion,
        ai_response: aiResponse,
        context_chunks: relevantChunks.map(c => ({
          chunk_id: c.id,
          document_id: c.document_id,
          similarity: c.similarity
        }))
      })
      .select()
      .single();

    if (saveError) {
      console.error('Error al guardar en historial:', saveError);
      // No lanzamos error, la respuesta ya fue generada
    }

    console.log('✅ Respuesta generada y guardada\n');

    // 5. Responder al usuario
    res.status(200).json({
      success: true,
      data: {
        question: userQuestion,
        answer: aiResponse,
        sources: relevantChunks.map(chunk => ({
          document_title: chunk.document_title,
          document_id: chunk.document_id,
          chunk_preview: chunk.content.substring(0, 150) + '...',
          similarity: Math.round(chunk.similarity * 100)
        })),
        chat_id: chatRecord?.id
      }
    });

  } catch (error) {
    console.error('❌ Error en chat:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar mensaje',
      message: error.message
    });
  }
}

/**
 * GET /api/chat/history
 * Obtiene el historial de chat del usuario
 */
export async function getChatHistory(req, res) {
  try {
    const userId = req.user.id;
    const { course_id, limit = 50 } = req.query;

    let query = supabase
      .from('chat_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    // Filtrar por curso si se especifica
    if (course_id) {
      query = query.eq('course_id', course_id);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.status(200).json({
      success: true,
      data: data.reverse(), // Orden cronológico
      count: data.length
    });

  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener historial',
      message: error.message
    });
  }
}

/**
 * GET /api/chat/history/:courseId
 * Obtiene el historial de chat de un curso específico
 */
export async function getChatHistoryByCourse(req, res) {
  try {
    const userId = req.user.id;
    const { courseId } = req.params;
    const { limit = 50 } = req.query;

    // Verificar que el curso pertenece al usuario
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id, name')
      .eq('id', courseId)
      .eq('user_id', userId)
      .single();

    if (courseError || !course) {
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado',
        message: 'El curso no existe o no tienes permiso para acceder'
      });
    }

    // Obtener historial del curso
    const { data, error } = await supabase
      .from('chat_history')
      .select('*')
      .eq('course_id', courseId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (error) throw error;

    res.status(200).json({
      success: true,
      data: {
        course: course,
        messages: data.reverse(), // Orden cronológico
        count: data.length
      }
    });

  } catch (error) {
    console.error('Error al obtener historial por curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener historial',
      message: error.message
    });
  }
}

/**
 * DELETE /api/chat/history
 * Elimina todo el historial de chat del usuario
 */
export async function clearChatHistory(req, res) {
  try {
    const userId = req.user.id;
    const { course_id } = req.query;

    let query = supabase
      .from('chat_history')
      .delete()
      .eq('user_id', userId);

    // Si se especifica curso, eliminar solo de ese curso
    if (course_id) {
      query = query.eq('course_id', course_id);
    }

    const { error } = await query;

    if (error) throw error;

    res.status(200).json({
      success: true,
      message: course_id 
        ? 'Historial del curso eliminado exitosamente'
        : 'Historial completo eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar historial:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar historial',
      message: error.message
    });
  }
}

/**
 * DELETE /api/chat/history/:id
 * Elimina un mensaje específico del historial
 */
export async function deleteMessage(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const { data, error } = await supabase
      .from('chat_history')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Mensaje no encontrado',
          message: 'El mensaje no existe o no tienes permiso para eliminarlo'
        });
      }
      throw error;
    }

    res.status(200).json({
      success: true,
      data: data,
      message: 'Mensaje eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar mensaje:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar mensaje',
      message: error.message
    });
  }
}
