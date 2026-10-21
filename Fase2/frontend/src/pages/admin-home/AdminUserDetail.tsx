import React, { useEffect, useState } from 'react';
import { ArrowLeft, Mail, Phone, MapPin, Cake, Download, Edit2, FileWarning } from 'lucide-react';
import { adminApi } from '../../shared/api/admin.api';
import type { UsuarioAdmin } from '../../shared/api/admin.api';
import { getFileUrl } from '../../shared/api';

interface AdminUserDetailProps {
  userId: number;
  onBack: () => void;
  onUpdate?: () => void;
}

export const AdminUserDetail: React.FC<AdminUserDetailProps> = ({ userId, onBack, onUpdate }) => {
  const [usuario, setUsuario] = useState<UsuarioAdmin | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<UsuarioAdmin>>({});
  const [activeTab, setActiveTab] = useState<'info' | 'docs' | 'actions'>('info');

  useEffect(() => {
    cargarUsuario();
  }, [userId]);

  const cargarUsuario = async () => {
    try {
      setLoading(true);
      const data = await adminApi.obtenerUsuario(userId);
      setUsuario(data);
      setEditData({
        nombre: data.nombre || '',
        apellido: data.apellido || '',
        telefono: data.telefono || '',
        direccion: data.direccion || '',
        fecha_nacimiento: data.fecha_nacimiento || '',
        genero: data.genero || '',
      });
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const guardarEdicion = async () => {
    if (!usuario) return;
    try {
      const actualizado = await adminApi.editarUsuario(usuario.id, editData);
      setUsuario(actualizado);
      setIsEditing(false);
      if (onUpdate) onUpdate();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <button onClick={onBack} className="flex items-center gap-2 text-blue-600 mb-4 hover:text-blue-700">
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div>Cargando...</div>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="p-6">
        <button onClick={onBack} className="flex items-center gap-2 text-blue-600 mb-4 hover:text-blue-700">
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-red-600">{errorMsg || 'Usuario no encontrado'}</div>
      </div>
    );
  }

  const getBadgeColor = () => {
    switch (usuario.estado_aprobacion) {
      case 'aprobado':
        return 'bg-green-100 text-green-800';
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'rechazado':
        return 'bg-red-100 text-red-800';
      case 'inactivo':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatearFecha = (fecha?: string): string => {
    if (!fecha) return 'No registrada';
    try {
      return new Date(fecha).toLocaleDateString('es-ES');
    } catch {
      return 'Fecha inválida';
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      {/* Header */}
      <button onClick={onBack} className="flex items-center gap-2 text-blue-600 mb-6 hover:text-blue-700">
        <ArrowLeft className="w-4 h-4" /> Volver
      </button>

      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start gap-4">
          {usuario.foto_url && (
            <img
              src={getFileUrl(usuario.foto_url)}
              alt={`${usuario.nombre} ${usuario.apellido}`}
              className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {usuario.nombre} {usuario.apellido}
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getBadgeColor()}`}>
                {usuario.estado_aprobacion.charAt(0).toUpperCase() + usuario.estado_aprobacion.slice(1)}
              </span>
              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-semibold">
                {usuario.rol.charAt(0).toUpperCase() + usuario.rol.slice(1)}
              </span>
            </div>
          </div>
        </div>

        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            <Edit2 className="w-4 h-4" /> Editar
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6 space-x-4">
        <button
          onClick={() => setActiveTab('info')}
          className={`pb-2 px-4 font-semibold transition-colors ${
            activeTab === 'info' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
          }`}
        >
          Información
        </button>
        <button
          onClick={() => setActiveTab('docs')}
          className={`pb-2 px-4 font-semibold transition-colors ${
            activeTab === 'docs' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
          }`}
        >
          Documentos
        </button>
        <button
          onClick={() => setActiveTab('actions')}
          className={`pb-2 px-4 font-semibold transition-colors ${
            activeTab === 'actions' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
          }`}
        >
          Acciones
        </button>
      </div>

      {/* Tab: Información */}
      {activeTab === 'info' && (
        <div className="space-y-6">
          {isEditing ? (
            <div className="space-y-4 bg-gray-50 p-4 rounded-md">
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Nombre"
                  value={editData.nombre || ''}
                  onChange={(e) => setEditData({ ...editData, nombre: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="Apellido"
                  value={editData.apellido || ''}
                  onChange={(e) => setEditData({ ...editData, apellido: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <input
                type="tel"
                placeholder="Teléfono"
                value={editData.telefono || ''}
                onChange={(e) => setEditData({ ...editData, telefono: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="text"
                placeholder="Dirección"
                value={editData.direccion || ''}
                onChange={(e) => setEditData({ ...editData, direccion: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="date"
                value={editData.fecha_nacimiento || ''}
                onChange={(e) => setEditData({ ...editData, fecha_nacimiento: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                value={editData.genero || ''}
                onChange={(e) => setEditData({ ...editData, genero: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar género</option>
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
                <option value="O">Otro</option>
              </select>

              <div className="flex gap-2">
                <button
                  onClick={guardarEdicion}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                >
                  Guardar
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-gray-400 text-white rounded-md hover:bg-gray-500 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-semibold text-gray-600">Email</label>
                <div className="flex items-center gap-2 text-gray-800 mt-1">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {usuario.correo}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600">Carnet ID</label>
                <div className="text-gray-800 mt-1">{usuario.carnet_id}</div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600">Teléfono</label>
                <div className="flex items-center gap-2 text-gray-800 mt-1">
                  <Phone className="w-4 h-4 text-gray-400" />
                  {usuario.telefono || 'No registrado'}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600">Dirección</label>
                <div className="flex items-center gap-2 text-gray-800 mt-1">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  {usuario.direccion || 'No registrada'}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600">Fecha de Nacimiento</label>
                <div className="flex items-center gap-2 text-gray-800 mt-1">
                  <Cake className="w-4 h-4 text-gray-400" />
                  {formatearFecha(usuario.fecha_nacimiento)}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600">Género</label>
                <div className="text-gray-800 mt-1">{usuario.genero || 'No especificado'}</div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600">Registrado el</label>
                <div className="text-gray-800 mt-1">{formatearFecha(usuario.fecha_registro)}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Documentos */}
      {activeTab === 'docs' && (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-semibold text-gray-600">Foto de Perfil</label>
            {usuario.foto_url ? (
              <div className="mt-2 flex items-center gap-2">
                <a
                  href={getFileUrl(usuario.foto_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                >
                  <Download className="w-4 h-4" /> Ver foto
                </a>
              </div>
            ) : (
              <div className="text-gray-500 mt-2">No ha cargado foto</div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-600">
                Documento PDF (Carnet / CV)
              </label>
              {usuario.documento_pdf_url && (
                <a
                  href={getFileUrl(usuario.documento_pdf_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700"
                >
                  <Download className="w-3.5 h-3.5" /> Descargar
                </a>
              )}
            </div>

            {usuario.documento_pdf_url ? (
              <div className="mt-2 border border-gray-200 rounded-md overflow-hidden bg-gray-50">
                <iframe
                  src={getFileUrl(usuario.documento_pdf_url)}
                  title={`Documento PDF de ${usuario.nombre} ${usuario.apellido}`}
                  className="w-full h-[70vh]"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-gray-500 mt-2">
                <FileWarning className="w-4 h-4" /> No ha cargado documento
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Acciones */}
      {activeTab === 'actions' && (
        <div className="space-y-4 bg-gray-50 p-4 rounded-md">
          {usuario.estado_aprobacion === 'pendiente' && (
            <div className="text-sm text-gray-600 mb-4">Esta cuenta está pendiente de aprobación</div>
          )}
          {usuario.estado_aprobacion === 'aprobado' && (
            <div className="text-sm text-gray-600 mb-4">Esta cuenta está activa</div>
          )}
          {usuario.estado_aprobacion === 'rechazado' && (
            <div className="text-sm text-gray-600 mb-4">Esta cuenta ha sido rechazada</div>
          )}
          {usuario.estado_aprobacion === 'inactivo' && (
            <div className="text-sm text-gray-600 mb-4">Esta cuenta ha sido dada de baja</div>
          )}

          <p className="text-xs text-gray-500">
            Las acciones se encuentran disponibles en la vista de gestión de cuentas.
          </p>
        </div>
      )}
    </div>
  );
};
