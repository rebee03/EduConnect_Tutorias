import React, { useEffect, useState, useRef } from 'react';
import { Shield, Clock, UserCheck, Ban, CheckCircle, XCircle, UserMinus } from 'lucide-react';
import { adminApi } from '../../shared/api/admin.api';
import type { UsuarioAdmin } from '../../shared/api/admin.api';

interface AdminUsersManagerProps {
  onUpdate?: () => void;
}

export const AdminUsersManager: React.FC<AdminUsersManagerProps> = ({ onUpdate }) => {
  const [tab, setTab] = useState<'pendiente' | 'aprobado' | 'inactivo'>('pendiente');
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Undo Toast State
  const [undoToast, setUndoToast] = useState<{
    user: UsuarioAdmin;
    motivo: string;
    countdown: number;
  } | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const ejecutarBajaFinal = async (userId: number, motivoBaja: string) => {
    try {
      await adminApi.darDeBajaUsuario(userId, motivoBaja);
      cargarUsuarios(tab);
      if (onUpdate) onUpdate();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUndo = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setUndoToast(null);
  };

  // Modal State
  const [selectedUser, setSelectedUser] = useState<UsuarioAdmin | null>(null);
  const [actionType, setActionType] = useState<'rechazar' | 'baja' | 'aprobar' | null>(null);
  const [motivo, setMotivo] = useState('');

  const cargarUsuarios = async (estado: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await adminApi.listarUsuariosPorEstado(estado);
      setUsuarios(data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios(tab);
  }, [tab]);

  const abrirModalConfirmacion = (user: UsuarioAdmin, type: 'rechazar' | 'baja' | 'aprobar') => {
    setSelectedUser(user);
    setActionType(type);
    setMotivo('');
  };

  const ejecutarAccionModal = async () => {
    if (!selectedUser || !actionType) return;

    if (actionType === 'aprobar') {
      try {
        await adminApi.aprobarUsuario(selectedUser.id);
        setSelectedUser(null);
        setActionType(null);
        cargarUsuarios(tab);
        if (onUpdate) onUpdate();
      } catch (err: any) {
        alert(err.message);
      }
      return;
    }

    if (actionType === 'rechazar' && !motivo.trim()) {
      alert('Debes ingresar un motivo de rechazo');
      return;
    }

    if (actionType === 'baja') {
      const user = selectedUser;
      const currentMotivo = motivo;
      setSelectedUser(null);
      setActionType(null);
      setUndoToast({ user, motivo: currentMotivo, countdown: 5 });

      timerRef.current = setInterval(() => {
        setUndoToast((prev) => {
          if (!prev) {
            if (timerRef.current) clearInterval(timerRef.current);
            return null;
          }
          if (prev.countdown <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            ejecutarBajaFinal(prev.user.id, prev.motivo);
            return null;
          }
          return { ...prev, countdown: prev.countdown - 1 };
        });
      }, 1000);
      return;
    }

    try {
      await adminApi.rechazarUsuario(selectedUser.id, motivo);
      setSelectedUser(null);
      setActionType(null);
      cargarUsuarios(tab);
      if (onUpdate) onUpdate();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white rounded-lg shadow-md border border-gray-100">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        <Shield className="w-6 h-6 text-blue-600" />
        Gestión de Cuentas
      </h2>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6 space-x-4">
        <button
          data-cy="tab-solicitudes-pendientes"
          onClick={() => setTab('pendiente')}
          className={`pb-2 px-4 font-semibold transition-colors flex items-center gap-2 ${tab === 'pendiente' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          <Clock className="w-4 h-4" />
          Solicitudes Pendientes
        </button>
        <button
          data-cy="tab-usuarios-activos"
          onClick={() => setTab('aprobado')}
          className={`pb-2 px-4 font-semibold transition-colors flex items-center gap-2 ${tab === 'aprobado' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          <UserCheck className="w-4 h-4" />
          Usuarios Activos
        </button>
        <button
          data-cy="tab-inactivos"
          onClick={() => setTab('inactivo')}
          className={`pb-2 px-4 font-semibold transition-colors flex items-center gap-2 ${tab === 'inactivo' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          <Ban className="w-4 h-4" />
          Inactivos / Rechazados
        </button>
      </div>

      {errorMsg && <p className="text-red-500 mb-4">{errorMsg}</p>}

      {/* Tabla */}
      {loading ? (
        <p className="text-gray-500 py-4">Cargando usuarios...</p>
      ) : usuarios.length === 0 ? (
        <p className="text-gray-500 py-4">No hay usuarios en estado "{tab}".</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b text-gray-700">
                <th className="p-3 font-semibold">Nombre</th>
                <th className="p-3 font-semibold">Correo</th>
                <th className="p-3 font-semibold">Rol</th>
                <th className="p-3 font-semibold">Estado</th>
                <th className="p-3 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="p-3 font-medium text-gray-900">{u.nombre} {u.apellido}</td>
                  <td className="p-3 text-gray-600">{u.correo}</td>
                  <td className="p-3 capitalize text-gray-700">{u.rol}</td>
                  <td className="p-3 capitalize">
                    <span className={`px-2 py-1 text-xs rounded font-medium ${u.estado_aprobacion === 'aprobado' ? 'bg-green-100 text-green-800' :
                      u.estado_aprobacion === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                      {u.estado_aprobacion}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2 flex justify-end gap-2">
                    {tab === 'pendiente' && (
                      <>
                        <button
                          data-cy="aprobar-btn"
                          onClick={() => abrirModalConfirmacion(u, 'aprobar')}
                          className="inline-flex items-center gap-1.5 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm font-medium transition-colors"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Aprobar
                        </button>
                        <button
                          onClick={() => abrirModalConfirmacion(u, 'rechazar')}
                          data-cy="rechazar-btn"
                          className="inline-flex items-center gap-1.5 bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm font-medium transition-colors"
                        >
                          <XCircle className="w-4 h-4" />
                          Rechazar
                        </button>
                      </>
                    )}
                    {tab === 'aprobado' && (
                      <button
                        data-cy="baja-btn"
                        onClick={() => abrirModalConfirmacion(u, 'baja')}
                        className="inline-flex items-center gap-1.5 bg-amber-600 text-white px-3 py-1 rounded hover:bg-amber-700 text-sm font-medium transition-colors"
                      >
                        <UserMinus className="w-4 h-4" />
                        Dar de Baja
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
            <h3 className="text-lg font-bold mb-2 capitalize text-gray-900">
              {actionType === 'rechazar' ? 'Confirmar Rechazo' : actionType === 'baja' ? 'Confirmar Baja' : 'Confirmar Aprobación'}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              ¿Estás seguro de que deseas {actionType === 'rechazar' ? 'rechazar' : actionType === 'baja' ? 'dar de baja' : 'aprobar'} al usuario <span className="font-semibold text-gray-800">{selectedUser.nombre} {selectedUser.apellido}</span>?
            </p>
            {actionType !== 'aprobar' && (
              <>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motivo {actionType === 'rechazar' ? '(Obligatorio)' : '(Opcional)'}
                </label>
                <textarea
                  data-cy="motivo-textarea"
                  className="w-full border rounded p-2 text-sm mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  rows={3}
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ingresa la razón..."
                />
              </>
            )}
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 text-gray-600 border rounded text-sm hover:bg-gray-100 transition-colors"
              >
                Salir
              </button>
              <button
                data-cy="confirmar-modal-btn"
                onClick={ejecutarAccionModal}
                className={`px-4 py-2 text-white rounded text-sm font-medium transition-colors ${actionType === 'aprobar' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast de Deshacer (Principio 3: Control y Libertad) */}
      {undoToast && (
        <div className="fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-4 z-50 transition-all">
          <p className="text-sm">
            Dando de baja a <span className="font-semibold">{undoToast.user.nombre}</span> en <span className="font-mono bg-gray-800 px-1 rounded">{undoToast.countdown}s</span>
          </p>
          <button
            onClick={handleUndo}
            className="text-sm bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-blue-300 font-medium transition-colors"
          >
            Deshacer
          </button>
        </div>
      )}
    </div>
  );
};