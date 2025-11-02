'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const courseId = params.id;

  const [course, setCourse] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [error, setError] = useState(null);
  
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Auto-scroll al final cuando hay nuevos mensajes
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Cargar información del curso y historial de chat
  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setIsLoadingHistory(true);
        
        // Obtener información del curso
        const courseResponse = await api.get(`/api/courses/${courseId}`);
        setCourse(courseResponse.data.data);

        // Obtener historial de chat
        const historyResponse = await api.get(`/api/chat/history/${courseId}`);
        const history = historyResponse.data.data.messages || [];
        
        // Formatear mensajes para que tengan la estructura correcta
        const formattedMessages = history.map(msg => ({
          ...msg,
          isUser: msg.role === 'user'
        }));
        
        setMessages(formattedMessages);
      } catch (err) {
        console.error('Error al cargar datos:', err);
        setError('Error al cargar el chat. Por favor intenta de nuevo.');
      } finally {
        setIsLoadingHistory(false);
      }
    };

    fetchData();
  }, [user, courseId, router]);

  const handleSendMessage = async (messageText) => {
    setIsLoading(true);
    setError(null);

    // Agregar mensaje del usuario inmediatamente (optimistic update)
    const tempUserMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: messageText,
      created_at: new Date().toISOString(),
      isUser: true
    };
    setMessages(prev => [...prev, tempUserMessage]);

    try {
      // Enviar mensaje a la API
      const response = await api.post('/api/chat', {
        message: messageText,
        course_id: courseId
      });

      const chatData = response.data.data; // La respuesta está en data.data

      // Reemplazar mensaje temporal con la respuesta real
      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== tempUserMessage.id);
        return [
          ...filtered,
          {
            id: `user-${Date.now()}`,
            role: 'user',
            content: chatData.question,
            created_at: new Date().toISOString(),
            isUser: true
          },
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: chatData.answer,
            sources: chatData.sources,
            created_at: new Date().toISOString(),
            isUser: false
          }
        ];
      });
    } catch (err) {
      console.error('Error al enviar mensaje:', err);
      setError(err.response?.data?.error || 'Error al enviar el mensaje');
      
      // Remover mensaje temporal si hay error
      setMessages(prev => prev.filter(m => m.id !== tempUserMessage.id));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('¿Estás seguro de que quieres borrar todo el historial de chat?')) {
      return;
    }

    try {
      await api.delete('/api/chat/history');
      setMessages([]);
    } catch (err) {
      console.error('Error al borrar historial:', err);
      setError('Error al borrar el historial');
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => router.push('/dashboard')}
                className="text-blue-500 hover:text-blue-600 text-sm mb-2 flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
                Volver al Dashboard
              </button>
              {isLoadingHistory ? (
                <div className="h-8 w-64 bg-gray-200 animate-pulse rounded"></div>
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-gray-800">
                    💬 Chat: {course?.course_name || course?.name}
                  </h1>
                  {course?.description && (
                    <p className="text-gray-600 text-sm mt-1">{course.description}</p>
                  )}
                </>
              )}
            </div>
            
            {messages.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="text-red-500 hover:text-red-600 text-sm flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Borrar historial
              </button>
            )}
          </div>
        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden" style={{ height: 'calc(100vh - 280px)' }}>
          {/* Messages Area */}
          <div 
            ref={messagesContainerRef}
            className="overflow-y-auto p-6" 
            style={{ height: 'calc(100% - 120px)' }}
          >
            {isLoadingHistory ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Cargando historial...</p>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center max-w-md">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white text-2xl font-bold">AI</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    ¡Bienvenido al Chat!
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Haz preguntas sobre el contenido de tus documentos y obtén respuestas inteligentes basadas en el contexto.
                  </p>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-left">
                    <p className="font-semibold text-blue-900 mb-2">💡 Ejemplos de preguntas:</p>
                    <ul className="space-y-1 text-blue-800">
                      <li>• ¿Cuáles son los conceptos principales?</li>
                      <li>• Resume el tema X</li>
                      <li>• ¿Qué dice sobre Y?</li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <ChatMessage 
                    key={message.id || index} 
                    message={message} 
                    isUser={message.isUser}
                  />
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
            
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}
          </div>

          {/* Input Area */}
          <ChatInput 
            onSendMessage={handleSendMessage} 
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
