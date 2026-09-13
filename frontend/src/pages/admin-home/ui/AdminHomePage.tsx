import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { logout } from '../../../entities/session/model/sessionSlice';
import { Button } from '../../../shared/ui/Button';
import { AdminUsersManager } from '../AdminUsersManager';
import { AdminReports } from '../AdminReports';
import { AdminMetrics } from './AdminMetrics';

import { useState } from 'react';

export const AdminHomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleUserUpdate = () => {
    setRefreshKey(prev => prev + 1);
  };

  const confirmLogout = () => {
    dispatch(logout());
    toast.success('Sesión cerrada correctamente');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Navbar / Header superior */}
      <header className="max-w-6xl mx-auto mb-8 flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Panel de Administración</h1>
        <Button onClick={() => setShowLogoutModal(true)} className="max-w-xs bg-red-600 hover:bg-red-700">
          Cerrar Sesión
        </Button>
      </header>

      {/* Módulo de gestión de cuentas */}
      <main className="max-w-6xl mx-auto">
        <AdminMetrics refreshKey={refreshKey} />
        <AdminUsersManager onUpdate={handleUserUpdate} />
        <AdminReports />
      </main>

      {/* Modal de confirmación de Cierre de Sesión (Principio 3: Control y Libertad) */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold mb-2 text-gray-900">Cerrar Sesión</h3>
            <p className="text-sm text-gray-600 mb-6">
              ¿Estás seguro de que deseas salir? Tendrás que volver a iniciar sesión para acceder.
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 text-gray-600 border rounded text-sm hover:bg-gray-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmLogout}
                className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 font-medium transition-colors"
              >
                Sí, Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};