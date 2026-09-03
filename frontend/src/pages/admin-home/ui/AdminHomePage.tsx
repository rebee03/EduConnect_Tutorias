import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { logout } from '../../../entities/session/model/sessionSlice';
import { Button } from '../../../shared/ui/Button';

export const AdminHomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Sesión cerrada correctamente');
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Panel de Administración</h1>
      <Button onClick={handleLogout} className="max-w-xs">
        Cerrar Sesión
      </Button>
    </div>
  );
};
