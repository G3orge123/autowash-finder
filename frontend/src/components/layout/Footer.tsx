import React from 'react';
import Container from './Container';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 py-12 mt-16">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">
                W
              </div>
              <span className="text-xl font-bold text-white">Washify</span>
            </div>
            <p className="text-sm text-gray-400">
              Connect with the best car wash stations in your area.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-primary-400 transition">Browse Stations</a></li>
              <li><a href="#" className="hover:text-primary-400 transition">How It Works</a></li>
              <li><a href="#" className="hover:text-primary-400 transition">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">For Owners</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-primary-400 transition">Join as Owner</a></li>
              <li><a href="#" className="hover:text-primary-400 transition">Manage Bookings</a></li>
              <li><a href="#" className="hover:text-primary-400 transition">Analytics</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-primary-400 transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary-400 transition">Terms of Service</a></li>
              <li><a href="#" className="hover:text-primary-400 transition">Contact</a></li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800" />

        {/* Bottom */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-sm text-gray-400">
            © {currentYear} Washify. All rights reserved.
          </p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="text-gray-400 hover:text-primary-400 transition">Twitter</a>
            <a href="#" className="text-gray-400 hover:text-primary-400 transition">Facebook</a>
            <a href="#" className="text-gray-400 hover:text-primary-400 transition">Instagram</a>
          </div>
        </div>
      </Container>
    </footer>
  );
};

Footer.displayName = 'Footer';

export default Footer;
