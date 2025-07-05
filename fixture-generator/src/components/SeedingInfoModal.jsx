import React from 'react';

const SeedingInfoModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm"></div>

      {/* Modal */}
      <div className="relative z-10 w-full max-w-5xl bg-gray-900/95 rounded-2xl shadow-2xl border border-gray-700/50 mx-4">
        {/* Skip Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <span className="text-sm font-medium">SKIP</span>
        </button>

        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Regular Seeding */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-lime-400 mb-4">SEEDING</h2>
              <p className="text-gray-300 leading-relaxed">
                Seeding refers to placing two participants apart from each other in a first round.
                The goal is to prevent top players from facing each other early in the competition.
              </p>
              <div className="mt-6 bg-black/40 rounded-xl p-6 border border-gray-800">
                <h3 className="text-lg font-semibold text-white mb-3">Key Points:</h3>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start">
                    <svg className="w-5 h-5 text-green-500 mr-2 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Ensures fair competition structure</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="w-5 h-5 text-green-500 mr-2 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Maintains competitive balance</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="w-5 h-5 text-green-500 mr-2 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Based on player rankings or past performance</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Special Seeding */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-lime-400 mb-4">SPECIAL SEEDING</h2>
              <p className="text-gray-300 leading-relaxed">
                Special seeding means placing top players directly into advanced rounds like quarterfinals or semifinals. 
                It skips early rounds to highlight elite skill or accommodate availability.
              </p>
              <div className="mt-6 bg-black/40 rounded-xl p-6 border border-gray-800">
                <h3 className="text-lg font-semibold text-white mb-3">Benefits:</h3>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start">
                    <svg className="w-5 h-5 text-green-500 mr-2 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Rewards higher-ranked players</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="w-5 h-5 text-green-500 mr-2 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Accommodates scheduling constraints</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="w-5 h-5 text-green-500 mr-2 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Creates more competitive later rounds</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Example Image */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-white mb-4">Example: Special Seeding Tournament Bracket</h3>
            <div className="bg-white rounded-xl p-4">
              <img 
                src="https://raw.githubusercontent.com/your-repo/tournament-bracket-example.png" 
                alt="Tournament Bracket Example"
                className="w-full h-auto"
              />
            </div>
          </div>

          {/* Close Button */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={onClose}
              className="bg-gradient-to-r from-green-500 to-lime-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-lime-600 transition-all duration-300 transform hover:scale-105"
            >
              Got it!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeedingInfoModal; 