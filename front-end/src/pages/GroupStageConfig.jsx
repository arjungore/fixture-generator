import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BackArrow from '../components/BackArrow';
import { ChevronRight, Users, Trophy, Settings, AlertCircle } from 'lucide-react';

const GroupStageConfig = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  
  // Get tournament details from location state
  const {
    tournamentName = '',
    sport = '',
    players = [],
    tournamentId = '',
  } = location.state || {};

  // State for group configuration
  const [config, setConfig] = useState({
    numberOfGroups: 2,
    matchesPerTeam: 1,
    playersPerGroup: Math.floor(players.length / 2),
    qualifiersPerGroup: 2,
    pointSystem: {
      win: 2,
      draw: 1,
      loss: 0
    },
    useCustomPoints: false
  });

  const [errors, setErrors] = useState({});

  // Calculate maximum possible groups
  const maxGroups = Math.floor(players.length / 2); // Minimum 2 players per group

  // Effect to validate and adjust players per group when number of groups changes
  useEffect(() => {
    const maxPlayersPerGroup = Math.floor(players.length / config.numberOfGroups);
    if (config.playersPerGroup > maxPlayersPerGroup) {
      setConfig(prev => ({
        ...prev,
        playersPerGroup: maxPlayersPerGroup
      }));
    }
  }, [config.numberOfGroups, players.length]);

  const validateForm = () => {
    const newErrors = {};

    if (config.numberOfGroups < 2) {
      newErrors.numberOfGroups = 'Minimum 2 groups required';
    }

    if (config.playersPerGroup < 2) {
      newErrors.playersPerGroup = 'Minimum 2 players per group required';
    }

    if (config.numberOfGroups * config.playersPerGroup > players.length) {
      newErrors.numberOfGroups = 'Not enough players for selected configuration';
    }

    if (config.qualifiersPerGroup * config.numberOfGroups < 2) {
      newErrors.qualifiersPerGroup = 'Total number of qualifiers must be at least 2';
    }

    // Validate points configuration if custom points are enabled
    if (config.useCustomPoints) {
      if (config.pointSystem.win < 0) {
        newErrors.winPoints = 'Win points must be 0 or greater';
      }
      if (config.pointSystem.draw < 0) {
        newErrors.drawPoints = 'Draw points must be 0 or greater';
      }
      if (config.pointSystem.loss < 0) {
        newErrors.lossPoints = 'Loss points must be 0 or greater';
      }
      if (config.pointSystem.win <= config.pointSystem.draw) {
        newErrors.winPoints = 'Win points must be greater than draw points';
      }
      if (config.pointSystem.draw < config.pointSystem.loss) {
        newErrors.drawPoints = 'Draw points must be greater than or equal to loss points';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      navigate('/group-results', {
        state: {
          tournamentName,
          sport,
          groupConfig: config,
          tournamentId,
          players
        }
      });
    }
  };

  return (
    <div className="w-full min-h-screen relative text-white">
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      
      <div className="relative z-10 w-full min-h-screen flex flex-col pt-16">
        {/* Header */}
        <Navbar />
        
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate(-1)} />
        </div>

        <div className="container mx-auto px-4 pt-24">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              Group Stage Configuration
            </h1>
            <p className="text-gray-400 text-center mb-8">Configure your tournament structure</p>

            <div className="bg-black/60 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-gray-700/50">
              {/* Number of Groups */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2 text-gray-300">
                  NUMBER OF GROUPS
                </label>
                <input
                  type="number"
                  value={config.numberOfGroups}
                  onChange={(e) => setConfig({ ...config, numberOfGroups: parseInt(e.target.value) || 2 })}
                  className="w-full bg-gray-900/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#95C11F] border border-gray-700/50 text-white"
                  min="2"
                  max={maxGroups}
                />
                {errors.numberOfGroups && (
                  <p className="text-red-400 text-sm mt-1">{errors.numberOfGroups}</p>
                )}
              </div>

              {/* Players per Group */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2 text-gray-300">
                  PLAYERS PER GROUP
                </label>
                <input
                  type="number"
                  value={config.playersPerGroup}
                  onChange={(e) => setConfig({ ...config, playersPerGroup: parseInt(e.target.value) || 2 })}
                  className="w-full bg-gray-900/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#95C11F] border border-gray-700/50 text-white"
                  min="2"
                  max={Math.floor(players.length / config.numberOfGroups)}
                />
                {errors.playersPerGroup && (
                  <p className="text-red-400 text-sm mt-1">{errors.playersPerGroup}</p>
                )}
              </div>

              {/* Matches per Team */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2 text-gray-300">
                  MATCHES PER TEAM
                </label>
                <input
                  type="number"
                  value={config.matchesPerTeam}
                  onChange={(e) => setConfig({ ...config, matchesPerTeam: parseInt(e.target.value) || 1 })}
                  className="w-full bg-gray-900/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#95C11F] border border-gray-700/50 text-white"
                  min="1"
                />
              </div>

              {/* Qualifiers per Group */}
              <div className="mb-8">
                <label className="block text-sm font-semibold mb-2 text-gray-300">
                  TEAMS QUALIFYING FROM EACH GROUP
                </label>
                <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mb-3">
                  <p className="text-blue-300 text-sm mb-2">
                    🏆 These teams will advance to the knockout stage
                  </p>
                  <p className="text-gray-400 text-xs">
                    Top {config.qualifiersPerGroup} team(s) from each group will qualify for single elimination
                  </p>
                </div>
                <input
                  type="number"
                  value={config.qualifiersPerGroup}
                  onChange={(e) => setConfig({ ...config, qualifiersPerGroup: parseInt(e.target.value) || 1 })}
                  className="w-full bg-gray-900/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#95C11F] border border-gray-700/50 text-white"
                  min="1"
                  max={config.playersPerGroup - 1}
                />
                {errors.qualifiersPerGroup && (
                  <p className="text-red-400 text-sm mt-1">{errors.qualifiersPerGroup}</p>
                )}
                <div className="mt-2 text-sm text-gray-400">
                  Total qualifying teams: {config.qualifiersPerGroup * config.numberOfGroups}
                </div>
              </div>

              {/* Points Configuration Section */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-semibold text-gray-300">
                    CUSTOMIZE POINTS SYSTEM
                  </label>
                  <div className="relative inline-block w-12 h-6">
                    <input
                      type="checkbox"
                      checked={config.useCustomPoints}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        useCustomPoints: e.target.checked
                      }))}
                      className="sr-only"
                    />
                    <div
                      onClick={() => setConfig(prev => ({
                        ...prev,
                        useCustomPoints: !prev.useCustomPoints
                      }))}
                      className={`block w-12 h-6 rounded-full transition-colors duration-200 ease-in-out cursor-pointer ${
                        config.useCustomPoints ? 'bg-[#95C11F]' : 'bg-gray-600'
                      }`}
                    >
                      <div
                        className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${
                          config.useCustomPoints ? 'transform translate-x-6' : ''
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {config.useCustomPoints && (
                  <div className="grid grid-cols-3 gap-4">
                    {/* Win Points */}
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-300">
                        WIN POINTS
                      </label>
                      <input
                        type="number"
                        value={config.pointSystem.win}
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          pointSystem: {
                            ...prev.pointSystem,
                            win: parseInt(e.target.value) || 0
                          }
                        }))}
                        className="w-full bg-gray-900/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#95C11F] border border-gray-700/50 text-white"
                        min="0"
                      />
                      {errors.winPoints && (
                        <p className="text-red-400 text-sm mt-1">{errors.winPoints}</p>
                      )}
                    </div>

                    {/* Draw Points */}
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-300">
                        DRAW POINTS
                      </label>
                      <input
                        type="number"
                        value={config.pointSystem.draw}
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          pointSystem: {
                            ...prev.pointSystem,
                            draw: parseInt(e.target.value) || 0
                          }
                        }))}
                        className="w-full bg-gray-900/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#95C11F] border border-gray-700/50 text-white"
                        min="0"
                      />
                      {errors.drawPoints && (
                        <p className="text-red-400 text-sm mt-1">{errors.drawPoints}</p>
                      )}
                    </div>

                    {/* Loss Points */}
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-300">
                        LOSS POINTS
                      </label>
                      <input
                        type="number"
                        value={config.pointSystem.loss}
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          pointSystem: {
                            ...prev.pointSystem,
                            loss: parseInt(e.target.value) || 0
                          }
                        }))}
                        className="w-full bg-gray-900/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#95C11F] border border-gray-700/50 text-white"
                        min="0"
                      />
                      {errors.lossPoints && (
                        <p className="text-red-400 text-sm mt-1">{errors.lossPoints}</p>
                      )}
                    </div>
                  </div>
                )}

                {!config.useCustomPoints && (
                  <div className="bg-gray-800/40 rounded-lg p-4 border border-gray-700/50">
                    <p className="text-gray-300 text-sm">Using default points system:</p>
                    <div className="grid grid-cols-3 gap-4 mt-2 text-center">
                      <div className="text-[#95C11F]">Win: 2 points</div>
                      <div className="text-blue-400">Draw: 1 point</div>
                      <div className="text-gray-400">Loss: 0 points</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-6 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400 flex items-center gap-2">
                  <AlertCircle size={20} />
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                className="w-full bg-[#95C11F] hover:bg-[#86ae1b] text-black font-bold py-4 px-6 rounded-xl transition duration-200 transform hover:scale-105 shadow-xl flex items-center justify-center gap-2"
              >
                Continue to Group Stage
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupStageConfig; 