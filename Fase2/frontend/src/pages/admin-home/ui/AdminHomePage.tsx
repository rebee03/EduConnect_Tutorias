import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { logout } from '../../../entities/session/model/sessionSlice';
import { Button } from '../../../shared/ui/Button';
import { AdminUsersManager } from '../AdminUsersManager';
import { AdminReports } from '../AdminReports';
import { AdminMetrics } from './AdminMetrics';
import { AdminUsersSearch } from '../AdminUsersSearch';
import { AdminUserDetail } from '../AdminUserDetail';

import { useState } from 'react';

type ViewType = 'manager' | 'search' | 'detail' | 'reports' | 'metrics';

export const AdminHomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Nueva lógica de vistas
  const [currentView, setCurrentView] = useState<ViewType>('manager');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const handleUserUpdate = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleSelectUser = (userId: number) => {
    setSelectedUserId(userId);
    setCurrentView('detail');
  };

  const handleBack = () => {
    setCurrentView('manager');
    setSelectedUserId(null);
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
        <Button data-cy="btn-cerrar-sesion" onClick={() => setShowLogoutModal(true)} className="max-w-xs bg-red-600 hover:bg-red-700">
          Cerrar Sesión
        </Button>
      </header>

      {/* Navegación de tabs */}
      <div className="max-w-6xl mx-auto mb-6 flex gap-2 border-b border-gray-300">
        <button
          onClick={() => {
            setCurrentView('manager');
            setSelectedUserId(null);
          }}
          className={`px-4 py-2 font-semibold transition-colors ${
            currentView === 'manager'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Gestión (Por Estado)
        </button>
        <button
          onClick={() => {
            setCurrentView('search');
            setSelectedUserId(null);
          }}
          className={`px-4 py-2 font-semibold transition-colors ${
            currentView === 'search'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Buscar Usuarios
        </button>
        <button
          onClick={() => {
            setCurrentView('metrics');
            setSelectedUserId(null);
          }}
          className={`px-4 py-2 font-semibold transition-colors ${
            currentView === 'metrics'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Métricas
        </button>
        <button
          onClick={() => {
            setCurrentView('reports');
            setSelectedUserId(null);
          }}
          className={`px-4 py-2 font-semibold transition-colors ${
            currentView === 'reports'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Reportes
        </button>
      </div>

      {/* Módulo de gestión de cuentas */}
      <main className="max-w-6xl mx-auto" key={refreshKey}>
        {currentView === 'manager' && (
          <AdminUsersManager onUpdate={handleUserUpdate} />
        )}

        {currentView === 'search' && (
          <AdminUsersSearch onSelectUser={handleSelectUser} />
        )}

        {currentView === 'detail' && selectedUserId && (
          <AdminUserDetail userId={selectedUserId} onBack={handleBack} onUpdate={handleUserUpdate} />
        )}

        {currentView === 'metrics' && (
          <AdminMetrics refreshKey={refreshKey} />
        )}

        {currentView === 'reports' && (
          <AdminReports />
        )}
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
                data-cy="btn-confirmar-cerrar-sesion"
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
