import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { Droplets, CalendarDays, User, Briefcase } from 'lucide-react';

export const Dashboard = () => {
  const { userEmail, logout } = useAuthStore();
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            
            <div className="flex items-center gap-8">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-blue-600">Washify</h1>
              </div>
              
              <div className="hidden sm:flex space-x-1">
                <Link 
                  to="/" 
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/') && location.pathname === '/' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Droplets className="w-4 h-4 mr-2" />
                  Spălătorii
                </Link>
                <Link 
                  to="/bookings" 
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/bookings') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <CalendarDays className="w-4 h-4 mr-2" />
                  Rezervări
                </Link>
                <Link 
                  to="/profile" 
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/profile') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <User className="w-4 h-4 mr-2" />
                  Profil
                </Link>
                {/* Link pentru Proprietari */}
                <Link 
                  to="/owner/stations" 
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/owner') ? 'bg-indigo-50 text-indigo-700' : 'text-indigo-600 hover:bg-indigo-50 hover:text-indigo-800'
                  }`}
                >
                  <Briefcase className="w-4 h-4 mr-2" />
                  Administrare
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden sm:block text-sm text-gray-600">Salut, {userEmail}</span>
              <button
                onClick={logout}
                className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
              >
                Deconectare
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Navigație Mobile */}
      <div className="sm:hidden bg-white border-b border-gray-200 px-2 py-2 flex space-x-1 overflow-x-auto">
        <Link 
          to="/" 
          className={`flex-none flex justify-center items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive('/') && location.pathname === '/' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          Spălătorii
        </Link>
        <Link 
          to="/bookings" 
          className={`flex-none flex justify-center items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive('/bookings') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          Rezervări
        </Link>
        <Link 
          to="/profile" 
          className={`flex-none flex justify-center items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive('/profile') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          Profil
        </Link>
        <Link 
          to="/owner/stations" 
          className={`flex-none flex justify-center items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive('/owner') ? 'bg-indigo-50 text-indigo-700' : 'text-indigo-600 hover:bg-indigo-50'
          }`}
        >
          Admin
        </Link>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};