import React from 'react';

const Footer = () => (
  <footer className="w-full bg-black/60 backdrop-blur-sm border-t border-gray-800 py-4">
    <div className="w-full px-6 lg:px-12">
      <div className="flex flex-col items-center justify-center">
        <div className="flex flex-row items-center space-x-4 text-gray-400 text-sm">
          <a href="#" className="hover:text-white transition-colors duration-300">Terms & Conditions</a>
          <span>|</span>
          <a href="#" className="hover:text-white transition-colors duration-300">Privacy Policy</a>
          <span>|</span>
          <a href="#" className="hover:text-white transition-colors duration-300">Support</a>
        </div>
        <div className="text-center text-gray-500 text-xs mt-3 border-t border-gray-800 pt-3 w-full">
          © 2025 ZEMO Sports Live. All rights reserved.
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
