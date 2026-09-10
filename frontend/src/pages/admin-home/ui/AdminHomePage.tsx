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

  const handleUserUpdate = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Sesión cerrada correctamente');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Navbar / Header superior */}
      <header className="max-w-6xl mx-auto mb-8 flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Panel de Administración</h1>
        <Button onClick={handleLogout} className="max-w-xs bg-red-600 hover:bg-red-700">
          Cerrar Sesión
        </Button>
      </header>

      {/* Módulo de gestión de cuentas */}
      <main className="max-w-6xl mx-auto">
        <AdminMetrics refreshKey={refreshKey} />
        <AdminUsersManager onUpdate={handleUserUpdate} />
        <AdminReports />
      </main>
    </div>
  );
};