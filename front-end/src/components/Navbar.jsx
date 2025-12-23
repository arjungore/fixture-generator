import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';
import { useAuth } from '../context/AuthContext';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profileImage } = useProfile();
  const { user, isAuthenticated, logout } = useAuth();

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="w-full bg-black/40 border-b border-gray-700/50 fixed top-0 left-0 z-50">
      <div className="w-full px-6 lg:px-12 py-1.5">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <img src="/main-website-logo.png" alt="Main Website Logo" className="h-12 w-auto" />
          </div>
          {/* Navigation */}
          <nav className="hidden lg:flex items-center">
            <button
              className={`font-semibold text-lg transition-colors duration-300 drop-shadow-md px-8 ${
                isActive('/') ? 'text-green-400' : 'text-white hover:text-green-300'
              }`}
              onClick={() => navigate('/')}
              style={{ background: 'none', border: 'none', padding: '0 2rem', margin: 0, cursor: 'pointer' }}
            >
              HOME
            </button>
            <button
              className={`font-semibold text-lg transition-colors duration-300 drop-shadow-md px-8 ${
                isActive('/about') ? 'text-green-400' : 'text-white hover:text-green-300'
              }`}
              onClick={() => navigate('/about')}
              style={{ background: 'none', border: 'none', padding: '0 2rem', margin: 0, cursor: 'pointer' }}
            >
              ABOUT US
            </button>
            <button
              className={`font-semibold text-lg transition-colors duration-300 drop-shadow-md px-8 ${
                isActive('/contact') ? 'text-green-400' : 'text-white hover:text-green-300'
              }`}
              onClick={() => navigate('/contact')}
              style={{ background: 'none', border: 'none', padding: '0 2rem', margin: 0, cursor: 'pointer' }}
            >
              CONTACT US
            </button>
            <button
              className={`font-semibold text-lg transition-colors duration-300 drop-shadow-md px-8 ${
                isActive('/sports') ? 'text-green-400' : 'text-white hover:text-green-300'
              }`}
              onClick={() => navigate('/sports')}
              style={{ background: 'none', border: 'none', padding: '0 2rem', margin: 0, cursor: 'pointer' }}
            >
              OUR SPORTS
            </button>
          </nav>
          {/* Profile Icon */}
          {/* Auth Section */}
          {isAuthenticated ? (
            <div className="flex items-center space-x-4">
              {/* User Info */}
              <div className="hidden md:flex items-center space-x-3">
                <span className="text-white font-medium">Welcome, {user?.username}</span>
              </div>
              
              {/* Profile Button */}
              <div className="cursor-pointer" onClick={() => navigate('/profile')}>
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center border-2 border-lime-400 overflow-hidden">
                  {user?.profileImage || profileImage ? (
                    <img
                      src={user?.profileImage || profileImage}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 text-white" />
                  )}
                </div>
              </div>
              
              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200"
              >
                <LogOut size={18} />
                <span className="hidden sm:block">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/auth')}
                className="px-6 py-2 bg-gradient-to-r from-[#95C11F] to-[#7ED321] text-black font-semibold rounded-lg hover:from-[#7ED321] hover:to-[#95C11F] transition-all duration-300 transform hover:scale-105"
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
