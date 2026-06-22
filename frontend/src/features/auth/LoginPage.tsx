import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore'; // Asigură-te că ruta e corectă

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // MOCK LOGIN: Simulăm că backend-ul ne-a returnat un token
    const fakeToken = "eyMockToken12345.Washify";
    
    console.log('Simulare login reușit pentru:', email);
    
    // Setăm userul în starea globală (Zustand + LocalStorage)
    setAuth(fakeToken, email);
    
    // Redirecționăm către aplicația propriu-zisă
    navigate('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
        <h2 className="mb-6 text-center text-3xl font-extrabold text-blue-600">Washify</h2>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Câmp Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Adresă de Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="block w-full rounded-md border border-gray-300 px-4 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="nume@exemplu.ro"
            />
          </div>

          {/* Câmp Parolă */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Parolă
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="block w-full rounded-md border border-gray-300 px-4 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 py-2.5 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 mt-2"
          >
            Intră în cont
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Nu ai cont?{' '}
          <Link to="/register" className="font-semibold text-blue-600 hover:underline">
            Creează unul acum
          </Link>
        </p>
      </div>
    </div>
  );
};