import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LogOut, GraduationCap, UserCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { RootState } from '../../../app/store/store';
import { logout } from '../../../entities/session/model/sessionSlice';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.session);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Sesión cerrada correctamente');
    navigate('/login', { replace: true });
  };

  const getRoleBadgeStyle = (rol?: string) => {
    switch (rol) {
      case 'administrador':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'tutor':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'estudiante':
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getRoleLabel = (rol?: string) => {
    switch (rol) {
      case 'administrador':
        return 'Administrador';
      case 'tutor':
        return 'Tutor';
      case 'estudiante':
        return 'Estudiante';
      default:
        return 'Usuario';
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo / Brand */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            Edu<span className="text-blue-600">Connect</span>
          </span>
        </Link>

        {/* User Info & Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          {user && (
            <div className="flex items-center gap-2 text-left">
              <UserCircle className="h-8 w-8 text-gray-400 hidden sm:block" />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-800 leading-tight">
                  {user.nombre} {user.apellido}
                </span>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full border w-max mt-0.5 ${getRoleBadgeStyle(
                    user.rol
                  )}`}
                >
                  {getRoleLabel(user.rol)}
                </span>
              </div>
            </div>
          )}

          {/* Botón de Cerrar Sesión */}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 hover:text-red-700 bg-gray-50 hover:bg-red-50 border border-gray-300 hover:border-red-200 rounded-md transition-colors cursor-pointer"
            title="Cerrar sesión"
          >
            <LogOut className="h-4 w-4 text-gray-500 group-hover:text-red-600" />
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </button>
        </div>
      </div>
    </header>
  );
};
