import React from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { LogOut } from 'lucide-react'; // Folosim o iconiță frumoasă

export const MainLayout = () => {
  const logout = useAuthStore((state) => state.logout);
  const userEmail = useAuthStore((state) => state.userEmail);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // Ștergem token-ul
    navigate('/login'); // Îl trimitem la login
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar-ul de sus */}
      <header className="flex items-center justify-between bg-white px-8 py-4 shadow-sm">
        <Link to="/" className="text-2xl font-extrabold text-blue-600 hover:text-blue-700">
          Washify
        </Link>
        
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600 hidden sm:block">{userEmail}</span>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      {/* Aici se va randa conținutul paginilor (harta, lista de spălătorii etc.) */}
      <main className="mx-auto max-w-7xl p-8">
        <Outlet />
      </main>
    </div>
  );
};