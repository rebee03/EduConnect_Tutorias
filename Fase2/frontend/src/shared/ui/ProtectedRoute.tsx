import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store/store';

interface ProtectedRouteProps {
  allowedRoles?: Array<'estudiante' | 'tutor' | 'administrador'>;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.session);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && (!user || !allowedRoles.includes(user.rol))) {
    // Si no tiene el rol permitido, enviarlo al inicio o mostrar unauthorized
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
