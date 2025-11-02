/**
 * Servicio de Chat con IA
 * Maneja conversaciones usando Gemini y RAG
 */

import { chatModel } from './gemini/client.js';
import { buildContextFromChunks, hasRelevantContext } from './searchService.js';

/**
 * Genera una respuesta usando Gemini con contexto RAG
 * @param {string} userQuestion - Pregunta del usuario
 * @param {Array} relevantChunks - Chunks recuperados por búsqueda semántica
 * @param {Array} conversationHistory - Historial de conversación (opcional)
 * @returns {Promise<string>} Respuesta generada
 */
export async function generateAIResponse(userQuestion, relevantChunks, conversationHistory = []) {
  try {
    // Verificar si el modelo está disponible
    if (!chatModel) {
      return generateFallbackResponse(userQuestion, relevantChunks);
    }

    // Construir contexto desde los chunks
    const context = buildContextFromChunks(relevantChunks);

    // Verificar si hay contexto relevante (umbral bajo: 25%)
    const hasContext = hasRelevantContext(relevantChunks, 0.25);

    console.log(`📝 Contexto relevante encontrado: ${hasContext}`);
    console.log(`📄 Longitud del contexto: ${context.length} caracteres`);

    // Construir el prompt
    const prompt = buildRAGPrompt(userQuestion, context, hasContext, conversationHistory);

    console.log('🤖 Generando respuesta con Gemini...');
    
    // Generar respuesta con Gemini
    const result = await chatModel.generateContent(prompt);
    const response = result.response.text();

    console.log('✅ Respuesta generada exitosamente');

    return response;

  } catch (error) {
    console.error('Error al generar respuesta con IA:', error);
    
    // Fallback: respuesta sin IA
    return generateFallbackResponse(userQuestion, relevantChunks);
  }
}

/**
 * Construye el prompt para RAG con sistema de instrucciones
 * @param {string} question - Pregunta del usuario
 * @param {string} context - Contexto de los documentos
 * @param {boolean} hasContext - Si hay contexto relevante
 * @param {Array} history - Historial de conversación
 * @returns {string} Prompt completo
 */
function buildRAGPrompt(question, context, hasContext, history = []) {
  let prompt = `Eres un asistente educativo inteligente que ayuda a estudiantes a comprender material de estudio.

Tu trabajo es responder preguntas basándote ÚNICAMENTE en la información proporcionada de los documentos del curso.

REGLAS IMPORTANTES:
1. Responde SOLO con información que esté en el contexto proporcionado
2. Si la información no está en el contexto, dilo claramente
3. Sé conciso pero completo en tus explicaciones
4. Usa un lenguaje claro y educativo
5. Si hay múltiples fragmentos relevantes, sintetiza la información
6. Cita las fuentes cuando sea apropiado (ej: "Según el documento X...")

`;

  // Agregar historial de conversación si existe
  if (history && history.length > 0) {
    prompt += `CONVERSACIÓN PREVIA:\n`;
    history.slice(-3).forEach(msg => { // Últimos 3 mensajes
      prompt += `Usuario: ${msg.user_message}\n`;
      prompt += `Asistente: ${msg.ai_response}\n\n`;
    });
  }

  // Agregar contexto
  if (hasContext) {
    prompt += `CONTEXTO DE LOS DOCUMENTOS:\n${context}\n`;
  } else {
    prompt += `NOTA: No se encontró información específica sobre este tema en los documentos del curso.\n\n`;
  }

  // Agregar pregunta del usuario
  prompt += `PREGUNTA DEL USUARIO:\n${question}\n\n`;
  prompt += `RESPUESTA:`;

  return prompt;
}

/**
 * Genera una respuesta de respaldo cuando Gemini no está disponible
 * @param {string} question - Pregunta del usuario
 * @param {Array} chunks - Chunks encontrados
 * @returns {string} Respuesta de respaldo
 */
function generateFallbackResponse(question, chunks) {
  console.warn('⚠️ Generando respuesta de respaldo (Gemini no disponible)');

  if (!chunks || chunks.length === 0) {
    return `Lo siento, no encontré información relevante en los documentos sobre: "${question}".\n\n` +
           `Por favor, intenta reformular tu pregunta o asegúrate de que el tema esté cubierto en los documentos subidos.`;
  }

  // Construir respuesta simple con los chunks encontrados
  let response = `Encontré la siguiente información relacionada con tu pregunta:\n\n`;

  chunks.slice(0, 2).forEach((chunk, index) => {
    response += `**Fragmento ${index + 1}** (de "${chunk.document_title}"):\n`;
    response += `${chunk.content}\n\n`;
  });

  response += `\n*Nota: Esta es una respuesta automática. Para obtener una respuesta más elaborada, configura la API de Google AI.*`;

  return response;
}

/**
 * Valida y sanitiza la pregunta del usuario
 * @param {string} question - Pregunta a validar
 * @returns {Object} { valid: boolean, error: string }
 */
export function validateQuestion(question) {
  if (!question || typeof question !== 'string') {
    return { valid: false, error: 'La pregunta es requerida' };
  }

  const trimmed = question.trim();

  if (trimmed.length < 3) {
    return { valid: false, error: 'La pregunta es demasiado corta (mínimo 3 caracteres)' };
  }

  if (trimmed.length > 1000) {
    return { valid: false, error: 'La pregunta es demasiado larga (máximo 1000 caracteres)' };
  }

  return { valid: true, question: trimmed };
}
