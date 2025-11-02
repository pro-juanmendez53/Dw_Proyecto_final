/**
 * Página Principal
 */

'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center py-20">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              StudyAI
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-4">
            Plataforma de Estudio con Inteligencia Artificial
          </p>
          <p className="text-lg text-gray-500 mb-12 max-w-2xl mx-auto">
            Sube tus documentos PDF y chatea con ellos usando IA.
            Tecnología RAG para respuestas precisas basadas en tu contenido.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all text-lg"
            >
              Comenzar Gratis
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-gray-50 text-gray-900 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all text-lg border border-gray-200"
            >
              Iniciar Sesión
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Organiza tus Cursos
            </h3>
            <p className="text-gray-600">
              Crea cursos y sube tus documentos PDF para tener todo organizado en un solo lugar.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Chatea con tus PDFs
            </h3>
            <p className="text-gray-600">
              Haz preguntas sobre tu material de estudio y obtén respuestas precisas generadas por IA.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Búsqueda Semántica
            </h3>
            <p className="text-gray-600">
              Tecnología RAG que encuentra la información relevante usando búsqueda vectorial.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
