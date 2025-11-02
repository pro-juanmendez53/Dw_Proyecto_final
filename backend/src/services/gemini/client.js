/**
 * Cliente de Google Generative AI (Gemini)
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../../config/config.js';

// Inicializar cliente de Google AI
const genAI = new GoogleGenerativeAI(config.googleAI.apiKey);

// Modelo para chat
export const chatModel = genAI.getGenerativeModel({ 
  model: 'gemini-2.0-flash-exp'
});

// Modelo para embeddings
export const embeddingModel = genAI.getGenerativeModel({ 
  model: 'text-embedding-004'
});

console.log('✅ Cliente Gemini inicializado');

export default genAI;
