import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { ProtectedRoute } from '../../../shared/ui/ProtectedRoute';
import { PublicRoute } from '../../../shared/ui/PublicRoute';
import { LoginPage } from '../../../pages/login/ui/LoginPage';
import { RegisterPage } from '../../../pages/register/ui/RegisterPage';
import { StudentHomePage } from '../../../pages/student-home/ui/StudentHomePage';
import { TutorHomePage } from '../../../pages/tutor-home/ui/TutorHomePage';
import { AdminHomePage } from '../../../pages/admin-home';
import { NotFoundPage } from '../../../pages/not-found';

const RootRedirect = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.session);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.rol === 'administrador') return <Navigate to="/admin" replace />;
  if (user.rol === 'tutor') return <Navigate to="/tutor" replace />;
  return <Navigate to="/estudiante" replace />;
};

export const AppRouter = () => {
  return (
    <Routes>
      {/* Redirección raíz */}
      <Route path="/" element={<RootRedirect />} />

      {/* Rutas Públicas protegidas para logueados */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Rutas Privadas por Rol */}
      <Route element={<ProtectedRoute allowedRoles={['estudiante']} />}>
        <Route path="/estudiante" element={<StudentHomePage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['tutor']} />}>
        <Route path="/tutor" element={<TutorHomePage />} />
      </Route>

      {/* Rutas Privadas Exclusivas de Administrador */}
      <Route element={<ProtectedRoute allowedRoles={['administrador']} />}>
        <Route path="/admin" element={<AdminHomePage />} />
      </Route>

      {/* Ruta NotFound 404 - No Encontrada */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
