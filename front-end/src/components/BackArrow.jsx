import React from 'react';
import { ChevronLeft } from 'lucide-react';

const BackArrow = ({ onClick, className = '' }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 text-black hover:text-gray-700 transition-colors duration-200 ${className}`}
    >
      <div className="flex items-center gap-1">
        <ChevronLeft className="w-5 h-5" />
        <span className="text-sm font-medium">
          BACK
        </span>
      </div>
    </button>
  );
};

export default BackArrow; 