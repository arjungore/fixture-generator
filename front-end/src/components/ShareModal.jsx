import React from 'react';

const ShareModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handleCopyLink = () => {
    const demoLink = "https://demo.co.in/cbf";
    navigator.clipboard.writeText(demoLink);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-xl font-semibold">SHARE DRAW</h2>
          <p className="text-gray-600 text-sm mt-1">Share Draw with Participants</p>
        </div>

        {/* Social Icons Grid */}
        <div className="grid grid-cols-3 gap-8 mb-8">
          <button className="flex flex-col items-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-1">
              <i className="fas fa-envelope text-xl"></i>
            </div>
            <span className="text-xs">Email</span>
          </button>
          <button className="flex flex-col items-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-1">
              <i className="fab fa-facebook-f text-xl"></i>
            </div>
            <span className="text-xs">Facebook</span>
          </button>
          <button className="flex flex-col items-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-1">
              <i className="fab fa-instagram text-xl"></i>
            </div>
            <span className="text-xs">Instagram</span>
          </button>
          <button className="flex flex-col items-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-1">
              <i className="fab fa-whatsapp text-xl"></i>
            </div>
            <span className="text-xs">WhatsApp</span>
          </button>
          <button className="flex flex-col items-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-1">
              <i className="fab fa-linkedin-in text-xl"></i>
            </div>
            <span className="text-xs">LinkedIn</span>
          </button>
          <button className="flex flex-col items-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-1">
              <i className="fab fa-twitter text-xl"></i>
            </div>
            <span className="text-xs">Twitter</span>
          </button>
        </div>

        {/* Or Share With Link */}
        <div className="text-center text-sm text-gray-500 mb-4">
          Or Share With Link
        </div>

        {/* Link Input and Copy */}
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value="https://demo.co.in/cbf"
            readOnly
            className="flex-1 border rounded px-3 py-2 text-sm bg-gray-50"
          />
          <button
            onClick={handleCopyLink}
            className="border rounded p-2"
          >
            <i className="far fa-copy"></i>
          </button>
        </div>

        {/* Download PDF Button */}
        <div className="flex gap-4">
          <button className="flex-1 bg-black text-white rounded py-2 px-4 flex items-center justify-center gap-2">
            <i className="fas fa-download"></i>
            DOWNLOAD PDF
          </button>
          <button
            onClick={onClose}
            className="border rounded px-4 py-2 hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
