import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../../../shared/ui/ProtectedRoute';
import { LoginPage } from '../../../pages/login/ui/LoginPage';
import { RegisterPage } from '../../../pages/register/ui/RegisterPage';
import { HomePage } from '../../../pages/home/ui/HomePage';

export const AppRouter = () => {
  return (
    <Routes>
      {/* Rutas Públicas */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Rutas Privadas Comunes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<HomePage />} />
      </Route>

      {/* Rutas Privadas Exclusivas de Administrador */}
      <Route element={<ProtectedRoute allowedRoles={['administrador']} />}>
        <Route path="/admin" element={<div>Dashboard Admin Placeholder</div>} />
      </Route>
    </Routes>
  );
};
