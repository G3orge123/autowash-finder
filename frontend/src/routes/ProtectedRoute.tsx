import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export const ProtectedRoute = () => {
  // Citim starea din Zustand (pe care am creat-o anterior)
  const token = useAuthStore((state) => state.token);

  // Dacă nu există token, trimitem user-ul direct la login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Dacă are token, îl lăsăm să vadă pagina cerută (Outlet randează rutele "copil")
  return <Outlet />;
};