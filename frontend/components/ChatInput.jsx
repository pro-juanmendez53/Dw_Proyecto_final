'use client';

import { useState } from 'react';

/**
 * Componente para el input de mensajes del chat
 * Maneja el envío de mensajes con validación y estado de carga
 */
export default function ChatInput({ onSendMessage, isLoading }) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isLoading) return;

    // Validar longitud mínima
    if (trimmedMessage.length < 3) {
      alert('El mensaje debe tener al menos 3 caracteres');
      return;
    }

    // Validar longitud máxima
    if (trimmedMessage.length > 1000) {
      alert('El mensaje no puede tener más de 1000 caracteres');
      return;
    }

    onSendMessage(trimmedMessage);
    setMessage('');
  };

  const handleKeyDown = (e) => {
    // Enviar con Enter (sin Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t bg-white p-4">
      <div className="flex gap-2">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe tu pregunta aquí... (Enter para enviar, Shift+Enter para nueva línea)"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows="2"
          disabled={isLoading}
          maxLength={1000}
        />
        <button
          type="submit"
          disabled={!message.trim() || isLoading}
          className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center min-w-[100px]"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm">Enviando...</span>
            </div>
          ) : (
            <span className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
              Enviar
            </span>
          )}
        </button>
      </div>
      <div className="mt-2 text-xs text-gray-500 flex justify-between">
        <span>Enter para enviar • Shift+Enter para nueva línea</span>
        <span>{message.length}/1000</span>
      </div>
    </form>
  );
}
