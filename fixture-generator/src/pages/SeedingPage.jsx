import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// AnimatedButton component
function AnimatedButton({ color, children, onClick, disabled }) {
  const [active, setActive] = React.useState(false);

  let activeClass = '';
  let normalClass = '';
  if (color === 'green') {
    activeClass = 'border-2 border-[#7ED321] bg-[#7ED321]/20 text-black shadow-green-300/40';
    normalClass = disabled 
      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
      : 'bg-[#7ED321] text-black hover:bg-[#6fc41a] active:bg-[#6fc41a] shadow-2xl hover:shadow-green-300/30';
  } else if (color === 'blue') {
    activeClass = 'border-2 border-blue-400 bg-blue-600/20 text-blue-400';
    normalClass = disabled
      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
      : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-2xl hover:shadow-blue-500/30';
  } else {
    activeClass = 'border-2 border-gray-400 bg-gray-600/20 text-gray-400';
    normalClass = 'bg-gray-400 text-white';
  }

  return (
    <button
      className={
        (active && !disabled ? activeClass : normalClass) +
        ' font-bold py-3 px-8 rounded-xl min-w-32 text-base transition-all duration-150'
      }
      style={{ outline: active ? 'none' : undefined }}
      onMouseDown={() => !disabled && setActive(true)}
      onMouseUp={() => setActive(false)}
      onMouseLeave={() => setActive(false)}
      onMouseEnter={() => !disabled && setActive(true)}
      onTouchStart={() => !disabled && setActive(true)}
      onTouchEnd={() => setActive(false)}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

// PlayerCard component for drag and drop
function PlayerCard({ player, index, onDragStart, isDragging, column }) {
  const getCardColor = () => {
    if (column === 'seeding') return 'border-yellow-400 bg-[#FFD600] text-black font-bold';
    if (column === 'special') return 'border-purple-500 bg-[#A259FF] text-white font-bold';
    return 'border-gray-600 bg-gray-800/60 text-gray-200';
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, player, index)}
      className={`p-3 rounded-xl border-2 cursor-move transition-all duration-200 mb-3 text-lg shadow-lg ${getCardColor()} ${
        isDragging ? 'opacity-50 scale-95' : 'hover:scale-105 hover:shadow-2xl'
      }`}
      style={{ minHeight: 60 }}
    >
      <div className="flex items-center justify-between">
        <span className="font-bold text-lg">{player.name}</span>
        <span className="text-sm opacity-75">#{index + 1}</span>
      </div>
    </div>
  );
}

// DropZone component
function DropZone({ title, players, onDrop, onDragOver, column, searchTerm, multiRow }) {
  const filteredPlayers = players.filter(player => 
    player.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getZoneStyle = () => {
    if (column === 'seeding') return 'border-yellow-500/50 bg-yellow-500/5';
    if (column === 'special') return 'border-purple-500/50 bg-purple-500/5';
    return 'border-gray-600/50 bg-gray-800/20';
  };

  return (
    <div className="flex-1 min-h-[400px]"> {/* Removed max-h-[500px] */}
      <h3 className="text-xl font-bold mb-3 text-center text-gray-200">{title}</h3>
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        className={`h-full border-2 border-solid rounded-xl p-4 transition-all duration-200 ${getZoneStyle()} overflow-y-auto`}
      >
        {filteredPlayers.length > 0 ? (
          multiRow ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredPlayers.map((player, index) => (
                <PlayerCard
                  key={`${player.id}-${column}`}
                  player={player}
                  index={index}
                  onDragStart={(e, p, i) => {
                    e.dataTransfer.setData('text/plain', JSON.stringify({ player: p, sourceColumn: column, sourceIndex: i }));
                  }}
                  column={column}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredPlayers.map((player, index) => (
                <PlayerCard
                  key={`${player.id}-${column}`}
                  player={player}
                  index={index}
                  onDragStart={(e, p, i) => {
                    e.dataTransfer.setData('text/plain', JSON.stringify({ player: p, sourceColumn: column, sourceIndex: i }));
                  }}
                  column={column}
                />
              ))}
            </div>
          )
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-2">📋</div>
              <p>{searchTerm ? 'No players match your search' : 'Drop players here'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const SeedingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get data from previous page
  const { 
    selectedSports = [], 
    currentSport = 'Unknown Sport',
    playersList = [],
    useSeeds = false,
    useSpecialSeeding = false 
  } = location.state || {};

  const [searchTerm, setSearchTerm] = useState('');
  
  // Initialize players with unique IDs
  const [allPlayers, setAllPlayers] = useState(
    playersList.map((name, index) => ({
      id: `player-${index}`,
      name: name || `Player ${index + 1}`,
      team: `Team ${index + 1}`,
      originalIndex: index
    }))
  );
  
  const [seedingPlayers, setSeedingPlayers] = useState([]);
  const [specialSeedingPlayers, setSpecialSeedingPlayers] = useState([]);

  // Handle drag over
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  // Handle drop
  const handleDrop = (e, targetColumn) => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const { player, sourceColumn } = data;

    if (sourceColumn === targetColumn) return; // Same column, do nothing

    // Remove player from source
    if (sourceColumn === 'all') {
      setAllPlayers(prev => prev.filter(p => p.id !== player.id));
    } else if (sourceColumn === 'seeding') {
      setSeedingPlayers(prev => prev.filter(p => p.id !== player.id));
    } else if (sourceColumn === 'special') {
      setSpecialSeedingPlayers(prev => prev.filter(p => p.id !== player.id));
    }

    // Add player to target
    if (targetColumn === 'all') {
      setAllPlayers(prev => [...prev, player]);
    } else if (targetColumn === 'seeding') {
      setSeedingPlayers(prev => [...prev, player]);
    } else if (targetColumn === 'special') {
      setSpecialSeedingPlayers(prev => [...prev, player]);
    }
  };

  const handleGenerateDraw = () => {
    // Prepare seeding data
    const seedingData = {
      regularSeeds: seedingPlayers,
      specialSeeds: specialSeedingPlayers,
      remainingPlayers: allPlayers
    };
    
    // Navigate to bracket/draw generation page
    navigate('/tournament-brackets', { 
      state: { 
        selectedSports,
        currentSport,
        seedingData,
        useSeeds,
        useSpecialSeeding
      }
    });
  };

  const handleBack = () => {
    navigate(-1);
  };

  // If no seeding options are enabled, redirect back
  if (!useSeeds && !useSpecialSeeding) {
    return (
      <div className="w-full min-h-screen relative text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Seeding Options Selected</h2>
          <button
            onClick={handleBack}
            className="bg-blue-500 hover:bg-blue-600 px-6 py-3 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen relative text-white overflow-x-hidden">
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      
      <div className="relative z-10 w-full flex flex-col">
        {/* Header */}
        <Navbar />

        {/* Main Content */}
        <main className="flex-1 p-4 pb-20">
          <div className="max-w-[1920px] mx-auto">
            {/* Page Header */}
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={handleBack}
                className="flex items-center text-gray-300 hover:text-white transition-colors"
              >
                <ArrowLeft size={20} className="mr-2" />
                Back to Player Upload
              </button>
            </div>

            <div className="text-center mb-8">
              <h1 className="text-3xl lg:text-4xl font-bold mb-3 text-gray-400">PLAYER SEEDING</h1>
              <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-3">
                {currentSport.toUpperCase()}
              </h2>
              <p className="text-lg text-gray-300 max-w-3xl mx-auto">
                Drag and drop players to organize seeding. Seeded players will be placed strategically in the tournament bracket.
              </p>
            </div>

            {/* Search Bar */}
            <div className="mb-8">
              <div className="max-w-md mx-auto relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search players..."
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Drag and Drop Area */}
            <div className="w-full mx-0 bg-black/60 backdrop-blur-lg rounded-3xl shadow-2xl border-2 border-gray-700/70 p-6 lg:p-8 pb-10 lg:pb-12 mb-8"> {/* Reduced padding */}
              <div
                className={`grid ${
                  useSeeds && useSpecialSeeding
                    ? 'grid-cols-1 lg:grid-cols-10' // Using 10 columns for better proportion control
                    : useSeeds || useSpecialSeeding
                    ? 'grid-cols-1 lg:grid-cols-4' // 1:3 ratio when only one seeding column
                    : 'grid-cols-1'
                } gap-x-4 lg:gap-x-8 gap-y-6 items-stretch w-full`}
              >
                {/* Seeding Column - Only show if useSeeds is true */}
                {useSeeds && (
                  <div className="flex flex-col justify-center h-full mb-6 w-full lg:col-span-2"> {/* Reduced margin */}
                    <DropZone
                      title="🏆 SEEDING"
                      players={seedingPlayers}
                      onDrop={(e) => handleDrop(e, 'seeding')}
                      onDragOver={handleDragOver}
                      column="seeding"
                      searchTerm={searchTerm}
                    />
                  </div>
                )}

                {/* All Players Column - 60% width when both seeding columns present */}
                <div className={`flex flex-col justify-center h-full mb-6 w-full ${
                  useSeeds && useSpecialSeeding
                    ? 'lg:col-span-6' // 60% width (6/10)
                    : (useSeeds || useSpecialSeeding)
                    ? 'lg:col-span-3' // 75% width (3/4) when only one seeding column
                    : ''
                }`}>
                  <DropZone
                    title="👥 ALL PLAYERS"
                    players={allPlayers}
                    onDrop={(e) => handleDrop(e, 'all')}
                    onDragOver={handleDragOver}
                    column="all"
                    searchTerm={searchTerm}
                    multiRow
                  />
                </div>

                {/* Special Seeding Column - Only show if useSpecialSeeding is true */}
                {useSpecialSeeding && (
                  <div className="flex flex-col justify-center h-full mb-6 w-full lg:col-span-2"> {/* Reduced margin */}
                    <DropZone
                      title="⭐ SPECIAL SEEDING"
                      players={specialSeedingPlayers}
                      onDrop={(e) => handleDrop(e, 'special')}
                      onDragOver={handleDragOver}
                      column="special"
                      searchTerm={searchTerm}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mb-8">
              <h3 className="text-lg font-semibold text-blue-300 mb-2">Instructions:</h3>
              <ul className="text-blue-200 space-y-1">
                <li>• Drag players from the center to assign them to seeding categories</li>
                <li>• Seeded players will be strategically placed in the tournament bracket</li>
                <li>• Special seeding allows for additional strategic placement</li>
                <li>• Use the search bar to quickly find specific players</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 mb-16 mt-8">
              <AnimatedButton
                color="blue"
                onClick={handleBack}
              >
                BACK
              </AnimatedButton>
              <AnimatedButton
                color="green"
                onClick={handleGenerateDraw}
              >
                GENERATE DRAW
              </AnimatedButton>
            </div>
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default SeedingPage;
