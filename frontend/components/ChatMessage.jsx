'use client';

/**
 * Componente para mostrar un mensaje individual del chat
 * Soporta mensajes del usuario y de la IA con fuentes
 */
export default function ChatMessage({ message, isUser }) {
  if (isUser) {
    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-[70%] bg-blue-500 text-white rounded-lg px-4 py-3 shadow-sm">
          <p className="text-sm whitespace-pre-wrap">{message.user_message}</p>
          <span className="text-xs text-blue-100 mt-1 block">
            {new Date(message.created_at).toLocaleTimeString('es-ES', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>
      </div>
    );
  }

  // Mensaje de la IA
  return (
    <div className="flex justify-start mb-4">
      <div className="max-w-[80%] bg-gray-100 rounded-lg px-4 py-3 shadow-sm">
        <div className="flex items-start gap-2 mb-2">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">AI</span>
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
              {message.ai_response}
            </p>
          </div>
        </div>

        {/* Fuentes/Contexto usado */}
        {message.context_chunks && message.context_chunks.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-600 mb-2">
              📚 Fuentes consultadas ({message.context_chunks.length}):
            </p>
            <div className="space-y-1">
              {message.context_chunks.slice(0, 3).map((chunk, idx) => (
                <div key={idx} className="text-xs text-gray-600 bg-white rounded px-2 py-1">
                  <span className="font-medium">Documento {idx + 1}</span>
                  {chunk.similarity && (
                    <span className="ml-2 text-gray-500">
                      (Relevancia: {Math.round(chunk.similarity * 100)}%)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <span className="text-xs text-gray-500 mt-2 block">
          {new Date(message.created_at).toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </span>
      </div>
    </div>
  );
}
