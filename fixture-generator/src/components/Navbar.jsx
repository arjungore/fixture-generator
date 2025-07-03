import React from 'react';
import { User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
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
          <nav className="hidden lg:flex items-center space-x-24">
            <button
              className="text-green-400 font-semibold text-lg hover:text-green-300 transition-colors duration-300 drop-shadow-md"
              onClick={() => navigate('/')}
              style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer' }}
            >
              HOME
            </button>
            <a href="#" className="text-white font-medium text-lg hover:text-green-300 transition-colors duration-300 drop-shadow-md">ABOUT US</a>
            <a href="#" className="text-white font-medium text-lg hover:text-green-300 transition-colors duration-300 drop-shadow-md">CONTACT US</a>
            <a href="#" className="text-white font-medium text-lg hover:text-green-300 transition-colors duration-300 drop-shadow-md">OUR SPORTS</a>
          </nav>
          {/* Profile Icon */}
          <div className="bg-black/60 backdrop-blur-sm p-1.5 rounded-full hover:bg-black/80 transition-colors cursor-pointer shadow-2xl border border-gray-600/50">
            <User size={20} className="text-white" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
