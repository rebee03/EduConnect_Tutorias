import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { logout } from '../../../entities/session/model/sessionSlice';
import { Button } from '../../../shared/ui/Button';
import { User } from 'lucide-react';

import { TutorSchedule } from '../../../features/tutor/ui/TutorSchedule';
import { TutorSessions } from '../../../features/tutor/ui/TutorSessions';
import { StudentProfile as TutorProfile } from '../../../features/student/ui/StudentProfile'; // Reusing the same profile since it's the same endpoint

export const TutorHomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: any) => state.session.user);

  const [activeTab, setActiveTab] = useState<'sesiones' | 'horarios' | 'perfil'>('sesiones');

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Sesión cerrada correctamente');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 relative">
      <div className="max-w-4xl mx-auto">
        
        {/* Encabezado */}
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex-1"></div>
          <h1 className="text-3xl font-extrabold text-gray-900 text-center flex-1 whitespace-nowrap">
            Panel del Tutor
          </h1>
          <div className="flex-1 flex justify-end items-center gap-4">
            {user && (
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                {user.foto_url ? (
                  <img 
                    src={`http://localhost:4000/${user.foto_url}`} 
                    alt="Perfil" 
                    className="w-8 h-8 rounded-full object-cover border border-gray-200"
                  />
                ) : (
                  <User className="w-5 h-5 text-gray-500" />
                )}
                <span>{user.nombre} {user.apellido}</span>
              </div>
            )}
            <Button 
              onClick={handleLogout} 
              className="bg-red-600 hover:bg-red-700 text-white font-medium px-6 border-transparent transition-colors"
            >
              Cerrar Sesión
            </Button>
          </div>
        </div>
        
        {/* Sistema de Pestañas (Tabs) */}
        <div className="flex bg-gray-200 p-1 rounded-lg mb-6 max-w-lg mx-auto">
          <button
            onClick={() => setActiveTab('sesiones')}
            className={`flex-1 text-sm py-2 px-4 rounded-md font-medium transition-colors ${
              activeTab === 'sesiones' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Mis Sesiones
          </button>
          <button
            onClick={() => setActiveTab('horarios')}
            className={`flex-1 text-sm py-2 px-4 rounded-md font-medium transition-colors ${
              activeTab === 'horarios' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Configurar Horarios
          </button>
          <button
            onClick={() => setActiveTab('perfil')}
            className={`flex-1 text-sm py-2 px-4 rounded-md font-medium transition-colors ${
              activeTab === 'perfil' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Mi Perfil
          </button>
        </div>

        {/* Contenido Condicional basado en el Tab */}
        {activeTab === 'horarios' && <TutorSchedule />}
        {activeTab === 'sesiones' && <TutorSessions />}
        {activeTab === 'perfil' && <TutorProfile />}
        
      </div>
    </div>
  );
};