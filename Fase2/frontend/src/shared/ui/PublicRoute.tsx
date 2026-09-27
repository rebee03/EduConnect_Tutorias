import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store/store';

export const PublicRoute: React.FC = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.session);

  if (isAuthenticated && user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
