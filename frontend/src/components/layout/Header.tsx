import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks';
import Button from '../ui/Button';
import Container from './Container';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, logoutLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="bg-white shadow sticky top-0 z-40">
      <Container className="flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
            W
          </div>
          <span className="text-xl font-bold text-gray-900">Washify</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-gray-700 hover:text-blue-600 transition">
            Acasă
          </Link>
          <Link to="/stations" className="text-gray-700 hover:text-blue-600 transition">
            Spălătorii
          </Link>
          {isAuthenticated && (
            <Link to="/bookings" className="text-gray-700 hover:text-blue-600 transition">
              Rezervările mele
            </Link>
          )}
          {isAuthenticated && (user?.roles.includes('OWNER') || user?.roles.includes('ADMIN')) && (
            <Link to="/dashboard" className="text-gray-700 hover:text-blue-600 transition">
              Dashboard
            </Link>
          )}
        </nav>

        {/* Auth Actions */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="text-gray-700 hover:text-blue-600 transition">
                {user?.profile.fullName || user?.email || 'Profil'}
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                isLoading={logoutLoading}
              >
                Deconectare
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/login')}
              >
                Autentificare
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/register')}
              >
                Înregistrare
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          ☰
        </button>
      </Container>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 p-4 bg-gray-50">
          <nav className="flex flex-col gap-4">
            <Link
              to="/"
              className="text-gray-700 hover:text-blue-600 transition block"
              onClick={() => setMobileMenuOpen(false)}
            >
              Acasă
            </Link>
            <Link
              to="/stations"
              className="text-gray-700 hover:text-blue-600 transition block"
              onClick={() => setMobileMenuOpen(false)}
            >
              Spălătorii
            </Link>
            {isAuthenticated && (
              <Link
                to="/bookings"
                className="text-gray-700 hover:text-blue-600 transition block"
                onClick={() => setMobileMenuOpen(false)}
              >
                Rezervările mele
              </Link>
            )}
            {isAuthenticated && (user?.roles.includes('OWNER') || user?.roles.includes('ADMIN')) && (
              <Link
                to="/dashboard"
                className="text-gray-700 hover:text-blue-600 transition block"
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
            )}
            {isAuthenticated && (
              <>
                <Link
                  to="/profile"
                  className="text-gray-700 hover:text-blue-600 transition block"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Profil
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  isLoading={logoutLoading}
                  className="w-full justify-start"
                >
                  Deconectare
                </Button>
              </>
            )}
            {!isAuthenticated && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    navigate('/login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start"
                >
                  Autentificare
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    navigate('/register');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start"
                >
                  Înregistrare
                </Button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

Header.displayName = 'Header';

export default Header;
