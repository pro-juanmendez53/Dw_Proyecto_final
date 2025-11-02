'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import DocumentUpload from '@/components/DocumentUpload';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export default function CoursePage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const courseId = params.id;

  const [course, setCourse] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // Estados para editar documento
  const [showEditDocModal, setShowEditDocModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [editDocTitle, setEditDocTitle] = useState('');
  const [updatingDoc, setUpdatingDoc] = useState(false);
  
  // Estados para eliminar documento
  const [showDeleteDocModal, setShowDeleteDocModal] = useState(false);
  const [deletingDocument, setDeletingDocument] = useState(null);
  const [deletingDoc, setDeletingDoc] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchCourseData();
  }, [user, courseId, router]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      
      // Obtener información del curso
      const courseResponse = await api.get(`/api/courses/${courseId}`);
      setCourse(courseResponse.data.data);

      // Obtener documentos del curso
      const docsResponse = await api.get(`/api/documents?course_id=${courseId}`);
      setDocuments(docsResponse.data.data || []);
      
    } catch (err) {
      console.error('Error al cargar datos:', err);
      console.error('Error response:', err.response?.data);
      setError(err.response?.data?.error || 'Error al cargar el curso');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { color: 'bg-yellow-100 text-yellow-800', text: '⏳ Pendiente' },
      processing: { color: 'bg-blue-100 text-blue-800', text: '⚙️ Procesando' },
      processed: { color: 'bg-green-100 text-green-800', text: '✅ Procesado' },
      ready: { color: 'bg-green-100 text-green-800', text: '✅ Listo' },
      error: { color: 'bg-red-100 text-red-800', text: '❌ Error' }
    };

    const badge = badges[status] || badges.pending;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const handleEditDocClick = (doc) => {
    setEditingDocument(doc);
    setEditDocTitle(doc.file_name || '');
    setShowEditDocModal(true);
  };

  const handleUpdateDocument = async (e) => {
    e.preventDefault();
    setUpdatingDoc(true);
    setError('');

    try {
      const response = await api.put(`/api/documents/${editingDocument.id}`, {
        title: editDocTitle,
      });

      setDocuments(documents.map(d => 
        d.id === editingDocument.id ? response.data.data : d
      ));
      
      setShowEditDocModal(false);
      setEditingDocument(null);
      setEditDocTitle('');
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Error al actualizar documento';
      setError(errorMessage);
    } finally {
      setUpdatingDoc(false);
    }
  };

  const handleDeleteDocClick = (doc) => {
    setDeletingDocument(doc);
    setShowDeleteDocModal(true);
  };

  const handleDeleteDocument = async () => {
    setDeletingDoc(true);
    setError('');

    try {
      await api.delete(`/api/documents/${deletingDocument.id}`);
      setDocuments(documents.filter(d => d.id !== deletingDocument.id));
      setShowDeleteDocModal(false);
      setDeletingDocument(null);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Error al eliminar documento';
      setError(errorMessage);
    } finally {
      setDeletingDoc(false);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-6xl mx-auto p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Cargando curso...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-6xl mx-auto p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-800 mb-4">{error || 'Curso no encontrado'}</p>
            <Link
              href="/dashboard"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              ← Volver al Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-6xl mx-auto p-6">
        {/* Header del Curso */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <Link
            href="/dashboard"
            className="text-blue-500 hover:text-blue-600 text-sm mb-4 inline-flex items-center gap-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Volver al Dashboard
          </Link>

          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                📖 {course.course_name || course.name}
              </h1>
              {course.description && (
                <p className="text-gray-600">{course.description}</p>
              )}
              <p className="text-sm text-gray-500 mt-2">
                Creado el {new Date(course.created_at).toLocaleDateString('es-ES', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>

            <Link
              href={`/courses/${courseId}/chat`}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all shadow-sm flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
              </svg>
              Ir al Chat
            </Link>
          </div>
        </div>

        {/* Sección de Documentos */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">📄 Documentos</h2>
              <p className="text-sm text-gray-600 mt-1">
                {documents.length} documento{documents.length !== 1 ? 's' : ''} en este curso
              </p>
            </div>
            
            <button
              onClick={() => setShowUploadModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              Subir Documento
            </button>
          </div>

          {/* Lista de Documentos */}
          {documents.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No hay documentos aún
              </h3>
              <p className="text-gray-600 mb-4">
                Sube tu primer documento PDF para empezar a chatear con su contenido
              </p>
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Subir Primer Documento
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="text-3xl">📄</div>
                      
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">
                          {doc.file_name}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <span>{doc.file_name}</span>
                          <span>•</span>
                          <span>{formatFileSize(doc.file_size)}</span>
                          <span>•</span>
                          <span>{new Date(doc.created_at).toLocaleDateString('es-ES')}</span>
                        </div>
                        {doc.total_chunks > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            {doc.total_chunks} fragmentos procesados
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {getStatusBadge(doc.status)}
                      <button
                        onClick={() => handleEditDocClick(doc)}
                        className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-sm font-medium transition-colors"
                        title="Editar documento"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteDocClick(doc)}
                        className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-sm font-medium transition-colors"
                        title="Eliminar documento"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {doc.error_message && (
                    <div className="mt-3 bg-red-50 border border-red-200 rounded p-2 text-sm text-red-800">
                      Error: {doc.error_message}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Upload */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Subir Documento
            </h2>
            
            <DocumentUpload
              courseId={courseId}
              onUploadSuccess={(newDoc) => {
                setDocuments([newDoc, ...documents]);
                setShowUploadModal(false);
              }}
              onClose={() => setShowUploadModal(false)}
            />
          </div>
        </div>
      )}

      {/* Modal Editar Documento */}
      {showEditDocModal && editingDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Editar Documento
            </h2>
            
            <form onSubmit={handleUpdateDocument} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título del Documento *
                </label>
                <input
                  type="text"
                  required
                  value={editDocTitle}
                  onChange={(e) => setEditDocTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: Capítulo 1 - Introducción"
                />
              </div>
              
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-600">
                  <strong>Archivo:</strong> {editingDocument.file_name}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  <strong>Tamaño:</strong> {formatFileSize(editingDocument.file_size)}
                </p>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditDocModal(false);
                    setEditingDocument(null);
                    setEditDocTitle('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={updatingDoc}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {updatingDoc ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Eliminar Documento */}
      {showDeleteDocModal && deletingDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="text-5xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                ¿Eliminar Documento?
              </h2>
              <p className="text-gray-600 mb-2">
                Estás a punto de eliminar el documento:
              </p>
              <p className="font-semibold text-gray-900 mb-4">
                "{deletingDocument.file_name}"
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-red-800">
                  ⚠️ Esta acción eliminará el documento y todos sus fragmentos procesados. No se puede deshacer.
                </p>
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteDocModal(false);
                    setDeletingDocument(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDeleteDocument}
                  disabled={deletingDoc}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                >
                  {deletingDoc ? 'Eliminando...' : 'Sí, Eliminar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
