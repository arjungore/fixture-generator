import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profileImage } = useProfile();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="w-full bg-black/40 backdrop-blur-md border-b border-gray-700/50 fixed top-0 left-0 z-50">
      <div className="w-full px-6 lg:px-12 py-1.5">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-green-400 to-green-600 p-1.5 rounded-xl shadow-2xl">
              <span className="text-black font-bold text-2xl">Z</span>
            </div>
            <div>
              <div className="font-bold text-2xl text-white drop-shadow-lg">ZEMO</div>
              <div className="text-sm text-gray-300">SPORTS LIVE</div>
            </div>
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
          <div className="ml-4 cursor-pointer" onClick={() => navigate('/profile')}>
            <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center border-2 border-lime-400 overflow-hidden">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
