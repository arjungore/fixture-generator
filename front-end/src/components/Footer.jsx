import React from 'react';

const Footer = () => (
  <footer className="w-full bg-black border-t border-gray-800 py-2 relative z-20">
    <div className="w-full px-6 lg:px-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-gray-400 text-xs">
          <a href="#" className="hover:text-white transition-colors duration-300">Terms</a>
          <span>|</span>
          <a href="#" className="hover:text-white transition-colors duration-300">Privacy</a>
          <span>|</span>
          <a href="#" className="hover:text-white transition-colors duration-300">Support</a>
        </div>
        <div className="text-gray-500 text-xs">
          © 2025 ZEMO Sports Live
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
