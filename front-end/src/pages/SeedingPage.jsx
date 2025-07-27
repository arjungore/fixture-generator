import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Search, ArrowLeft, Info } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SeedingInfoModal from '../components/SeedingInfoModal';
import BackArrow from '../components/BackArrow';
import { tournamentAPI } from '../utils/api';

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
        <span className="text-sm opacity-75">#{player.originalIndex !== undefined ? player.originalIndex + 1 : index + 1}</span>
      </div>
    </div>
  );
}

// DropZone component
const ROUND_OPTIONS = [
  'RO128', 'RO64', 'RO32', 'RO16', 'Quarterfinals', 'Semifinals', 'Finals'
];
// Compute dynamic round options based on number of participants
function getDynamicRoundOptions(participantCount) {
  const rounds = [
    { value: 'RO128', min: 129 },
    { value: 'RO64', min: 65 },
    { value: 'RO32', min: 33 },
    { value: 'RO16', min: 17 },
    { value: 'Quarterfinals', min: 9 },
    { value: 'Semifinals', min: 5 },
    { value: 'Finals', min: 2 },
  ];
  // Find the next power of 2 >= participantCount
  const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(participantCount)));
  // Filter rounds to only those possible for this bracket size
  return rounds.filter(r => nextPowerOf2 >= r.min).map(r => r.value);
}
const DropZone = ({ slots, onDrop, onDragOver, type, onSpecialRoundChange, roundOptions }) => {
  // Set column border only, no background
  let columnBorder = 'border-gray-600';
  if (type === 'seeding') {
    columnBorder = 'border-yellow-400';
  } else if (type === 'special') {
    columnBorder = 'border-purple-500';
  }

  // Track drag-over state for slots
  const [dragOverIdx, setDragOverIdx] = React.useState(null);

  // Slot border only, neutral background, highlight on drag-over, colored card if player present
  const getSlotClass = (idx, hasPlayer) => {
    if (dragOverIdx === idx) {
      if (type === 'seeding') return 'border-yellow-400 bg-[#FFD600] text-black font-bold';
      if (type === 'special') return 'border-purple-500 bg-[#A259FF] text-white font-bold';
    }
    if (hasPlayer) {
      if (type === 'seeding') return 'border-yellow-400 bg-[#FFD600] text-black font-bold';
      if (type === 'special') return 'border-purple-500 bg-[#A259FF] text-white font-bold';
    }
    if (type === 'seeding') return 'border-yellow-400 bg-transparent';
    if (type === 'special') return 'border-purple-500 bg-transparent';
    return 'border-gray-600 bg-transparent';
  };

  return (
    <div
      onDragOver={onDragOver}
      className={`min-h-[75vh] rounded-xl border-2 border-dashed ${columnBorder} bg-transparent p-4 transition-colors flex flex-col gap-4`}
    >
      {slots.map((slot, idx) => (
        <div
          key={idx}
          onDrop={(e) => { onDrop(e, idx); setDragOverIdx(null); }}
          onDragOver={() => setDragOverIdx(idx)}
          onDragLeave={() => setDragOverIdx(null)}
          draggable={!!slot.player}
          onDragStart={slot.player ? (e) => {
            e.dataTransfer.setData('text/plain', JSON.stringify({ player: slot.player, from: type, slotIdx: idx }));
          } : undefined}
          className={`rounded-lg border-2 min-h-[60px] flex items-center justify-between px-4 py-3 shadow-lg ${getSlotClass(idx, !!slot.player)} ${slot.player ? '' : 'opacity-60'} relative transition-colors`}
          style={{ cursor: slot.player ? 'move' : 'pointer' }}
        >
          <span className="font-bold text-lg">
            {slot.label}
          </span>
          {slot.player ? (
            <div className="flex items-center w-full">
              <span className="ml-2 text-left flex-1">{slot.player.name}</span>
              {type === 'special' && (
                <select
                  className="ml-2 px-2 py-1 rounded border border-gray-400 text-black text-sm"
                  value={slot.round || ''}
                  onChange={e => onSpecialRoundChange(idx, e.target.value)}
                >
                  <option value="">Select Round</option>
                  {roundOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              )}
            </div>
          ) : (
            <span className="ml-2 text-gray-400">Empty</span>
          )}
        </div>
      ))}
    </div>
  );
};

const SeedingPage = () => {
  // Handle drop for seeding slots
  // Enhanced drop logic for slots
  function handleSeedingDrop(e, slotIdx) {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const { player, from, slotIdx: fromSlotIdx } = data;
    // Remove from previous location
    if (from === 'special') {
      setSpecialSlots(prev => prev.map((slot, i) => i === fromSlotIdx ? { ...slot, player: null } : slot));
    } else if (from === 'seeding') {
      setSeedingSlots(prev => prev.map((slot, i) => i === fromSlotIdx ? { ...slot, player: null } : slot));
    } else if (from === 'all') {
      setAllPlayers(prev => prev.filter(p => p.name !== player.name));
    }
    // Add to new slot if empty
    setSeedingSlots(prev => prev.map((slot, i) => i === slotIdx && !slot.player ? { ...slot, player } : slot));
  }

  function handleSpecialDrop(e, slotIdx) {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const { player, from, slotIdx: fromSlotIdx } = data;
    if (from === 'seeding') {
      setSeedingSlots(prev => prev.map((slot, i) => i === fromSlotIdx ? { ...slot, player: null } : slot));
    } else if (from === 'special') {
      setSpecialSlots(prev => prev.map((slot, i) => i === fromSlotIdx ? { ...slot, player: null } : slot));
    } else if (from === 'all') {
      setAllPlayers(prev => prev.filter(p => p.name !== player.name));
    }
    setSpecialSlots(prev => prev.map((slot, i) => i === slotIdx && !slot.player ? { ...slot, player } : slot));
  }

  // Drop handler for ALL PLAYERS column
  function handleAllPlayersDrop(e) {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const { player, from, slotIdx: fromSlotIdx } = data;
    // Remove from previous slot
    if (from === 'seeding') {
      setSeedingSlots(prev => prev.map((slot, i) => i === fromSlotIdx ? { ...slot, player: null } : slot));
    } else if (from === 'special') {
      setSpecialSlots(prev => prev.map((slot, i) => i === fromSlotIdx ? { ...slot, player: null } : slot));
    }
    // Add back to allPlayers if not already present
    setAllPlayers(prev => prev.some(p => p.name === player.name) ? prev : [...prev, player]);
  }
  const location = useLocation();
  const params = useParams();
  const navigate = useNavigate();
  // Robust tournamentId fallback
  const [tournamentId, setTournamentId] = useState(
    location.state?.tournamentId ||
    params.tournamentId ||
    localStorage.getItem('tournamentId') ||
    null
  );
  useEffect(() => {
    if (tournamentId) {
      localStorage.setItem('tournamentId', tournamentId);
    }
  }, [tournamentId]);

  // Get data from previous page
  const {
    selectedSports = [],
    currentSport = 'Unknown Sport',
    playersList = [],
    useSeeds = false,
    useSpecialSeeding = false,
  } = location.state || {};

  const [searchTerm, setSearchTerm] = useState('');
  const [showInfoModal, setShowInfoModal] = useState(true);
  
  // Initialize players list
  const [allPlayers, setAllPlayers] = useState([]);
  const [loadingPlayers, setLoadingPlayers] = useState(!!tournamentId);
  const [playerLoadError, setPlayerLoadError] = useState(null);
  // Seeding slots: 10 numbered slots
  const [seedingSlots, setSeedingSlots] = useState(Array.from({ length: 10 }, (_, i) => ({ label: `Seed #${i + 1}`, player: null })));
  // Instead, use a configurable number of empty special seeding slots
const SPECIAL_SEED_COUNT = 10; // You can change this number as needed
const [specialSlots, setSpecialSlots] = useState(Array.from({ length: SPECIAL_SEED_COUNT }, () => ({ label: '', player: null })));

  // Always load players from navigation state if tournamentId is not present
  useEffect(() => {
    if (tournamentId) {
      setLoadingPlayers(true);
      setPlayerLoadError(null);
      tournamentAPI.getPlayers(tournamentId)
        .then(response => {
          if (response.players && response.players.length > 0) {
            setAllPlayers(response.players);
          } else if (playersList && playersList.length > 0) {
            setAllPlayers(playersList);
          } else {
            setAllPlayers([]);
          }
          setLoadingPlayers(false);
        })
        .catch(() => {
          // If backend fails, fallback to frontend data
          if (playersList && playersList.length > 0) {
            setAllPlayers(playersList);
          } else {
            setAllPlayers([]);
          }
          setLoadingPlayers(false);
        });
    } else {
      // No tournamentId: always use frontend data
      setAllPlayers(playersList && playersList.length > 0 ? playersList : []);
      setLoadingPlayers(false);
    }
    // eslint-disable-next-line
  }, [tournamentId, playersList]);

  // Function to save seeding configuration to database
  const saveSeedingToDatabase = async (players, seedingConfig) => {
    if (!tournamentId) return;
    // Always merge with defaults
    const defaultSeedingConfig = {
      useSeeds: false,
      useSpecialSeeding: false,
      seedingCompleted: false
    };
    const mergedConfig = { ...defaultSeedingConfig, ...seedingConfig };
    try {
      await tournamentAPI.updateSeeding(tournamentId, players, mergedConfig);
      console.log('Seeding configuration saved to database');
    } catch (error) {
      console.error('Error saving seeding configuration:', error);
    }
  };

  // Handle drag over
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  // Handle drop for seeding slots
  // ...existing code...

  // In handleGenerateDraw, pass all tournament info forward in navigation state, do not save to database here.
  const handleGenerateDraw = async (fixtureType) => {
    // Prepare all players list with seeding and special slot information
    const seededPlayers = seedingSlots
      .filter(slot => slot.player)
      .map((slot, idx) => ({
        ...slot.player,
        seed: idx + 1,
        isBye: false
      }));

    // FIX: Ensure special seeded players have specialSeed: true and round property
    const specialSeededPlayers = specialSlots
      .filter(slot => slot.player && slot.round)
      .map(slot => ({
        ...slot.player,
        specialSeed: true,
        isBye: false,
        specialSeedRound: slot.round
      }));

    // Get remaining unseeded players
    const seededPlayerNames = new Set([
      ...seededPlayers.map(p => p.name),
      ...specialSeededPlayers.map(p => p.name)
    ]);
    
    const unseededPlayers = allPlayers
      .filter(player => !seededPlayerNames.has(player.name))
      .map(player => ({
        ...player,
        isBye: false
      }));

    // Combine all players
    const players = [
      ...seededPlayers,
      ...specialSeededPlayers,
      ...unseededPlayers
    ];

    // Collect all tournament info
    const tournamentData = {
      ...location.state,
      players,
      seedingConfiguration: {
        useSeeds,
        useSpecialSeeding,
        seedingSlots: seedingSlots.filter(slot => slot.player),
        specialSlots: specialSlots.filter(slot => slot.player && slot.round)
      }
    };

    switch (fixtureType) {
      case 'Single Elimination':
        localStorage.setItem('tournamentDraft', JSON.stringify({
          ...tournamentData,
          fixtureType: 'Single Elimination',
          numberOfPlayers: players.length.toString(),
          seeds: seededPlayers.length > 0 ? 'Yes' : 'No',
        }));
        navigate('/single-elimination', {
          state: {
            ...tournamentData,
            fixtureType: 'Single Elimination',
            numberOfPlayers: players.length.toString(),
            seeds: seededPlayers.length > 0 ? 'Yes' : 'No',
          }
        });
        break;
      case 'Double Elimination':
        localStorage.setItem('tournamentDraft', JSON.stringify({
          ...tournamentData,
          fixtureType: 'Double Elimination',
          numberOfPlayers: players.length.toString(),
          seeds: seededPlayers.length > 0 ? 'Yes' : 'No',
        }));
        navigate('/double-elimination', {
          state: {
            ...tournamentData,
            fixtureType: 'Double Elimination',
            numberOfPlayers: players.length.toString(),
            seeds: seededPlayers.length > 0 ? 'Yes' : 'No',
          }
        });
        break;
      case 'Round Robin':
        localStorage.setItem('tournamentDraft', JSON.stringify({
          ...tournamentData,
          fixtureType: 'Round Robin',
          isRoundRobin: true,
          tournamentId,
        }));
        navigate('/final-fixtures', {
          state: {
            ...tournamentData,
            fixtureType: 'Round Robin',
            isRoundRobin: true,
            tournamentId,
            players,
            currentSport,
            tournamentName: tournamentData.tournamentName || 'Round Robin Tournament'
          }
        });
        break;
      case 'Group Stage':
        localStorage.setItem('tournamentDraft', JSON.stringify({
          ...tournamentData,
        }));
        navigate('/group-stage-config', {
          state: {
            ...tournamentData,
          }
        });
        break;
      default:
        alert('Please select a valid fixture type');
    }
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

  const handleSpecialRoundChange = (slotIdx, round) => {
    setSpecialSlots(prev => prev.map((slot, i) => i === slotIdx ? { ...slot, round } : slot));
  };

  const participantCount = allPlayers.length + seedingSlots.filter(s => s.player).length + specialSlots.filter(s => s.player).length;
  const dynamicRoundOptions = getDynamicRoundOptions(participantCount);

  if (loadingPlayers) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Loading players...</h2>
        </div>
      </div>
    );
  }
  if (playerLoadError) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">{playerLoadError}</h2>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-500 hover:bg-blue-600 px-6 py-3 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="w-full min-h-screen relative text-white overflow-x-hidden">
      {/* Info Modal */}
      <SeedingInfoModal isOpen={showInfoModal} onClose={() => setShowInfoModal(false)} />

      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      
      <div className="relative z-10 w-full flex flex-col">
        <Navbar />
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/upload-players')} />
        </div>

        {/* Main Content */}
        <main className="flex-1 p-4 pb-20">
          <div className="max-w-[1920px] mx-auto">
            {/* Page Header */}
            <div className="flex items-center justify-between mb-8">
              {/* Removed Back to Player Upload button */}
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

            {/* Drag and Drop Area */}
            <div className="w-full mx-0 bg-black/60 backdrop-blur-lg rounded-3xl shadow-2xl border-2 border-gray-700/70 p-6 lg:p-8 pb-10 lg:pb-12 mb-8">
              {/* Column Headers */}
              <div className="flex gap-8 mb-4">
                {useSeeds && (
                  <div className="w-[240px] flex-shrink-0">
                    <div className="flex items-center justify-center gap-2">
                      <h3 className="text-xl font-bold text-center">🏆 SEEDING</h3>
                      <button
                        onClick={() => setShowInfoModal(true)}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        <Info size={16} />
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex-1 min-w-0 flex flex-col items-center">
                  <h3 className="text-xl font-bold text-center">👥 ALL PLAYERS</h3>
                  {/* Search Bar moved here, below the heading and inside the box */}
                  <div className="w-full max-w-md mx-auto relative mt-4 mb-2">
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

                {useSpecialSeeding && (
                  <div className="w-[240px] flex-shrink-0">
                    <div className="flex items-center justify-center gap-2">
                      <h3 className="text-xl font-bold text-center">⭐ SPECIAL SEEDING</h3>
                      <button
                        onClick={() => setShowInfoModal(true)}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        <Info size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Drop Zones */}
              <div className="flex gap-8 items-start">
                {useSeeds && (
                  <div className="w-[240px] flex-shrink-0">
                    <DropZone
                      title="Seeding"
                      slots={seedingSlots}
                      onDrop={handleSeedingDrop}
                      onDragOver={handleDragOver}
                      type="seeding"
                    />
                  </div>
                )}

                {/* Center column: ALL PLAYERS */}
                <div className="flex-1 min-w-0">
                  <div
                    className="min-h-[75vh] rounded-xl border-2 border-dashed border-gray-600 bg-black/30 p-4 transition-colors grid grid-cols-2 gap-4 content-start"
                    onDrop={handleAllPlayersDrop}
                    onDragOver={handleDragOver}
                  >
                    {allPlayers
                      .filter(player => player.name.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map((player, index) => (
                        <div
                          key={index}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', JSON.stringify({ player, from: 'all' }));
                          }}
                          className="rounded-lg p-3 cursor-move transition-colors shadow-lg border-2 mb-3 text-lg bg-gray-800/60 text-gray-200 border-gray-600 hover:scale-105 hover:shadow-2xl"
                          style={{ minHeight: 60 }}
                        >
                          {player.name}
                        </div>
                      ))}
                  </div>
                </div>

                {useSpecialSeeding && (
                  <div className="w-[240px] flex-shrink-0">
                    <DropZone
                      title="Special Seeding"
                      slots={specialSlots}
                      onDrop={handleSpecialDrop}
                      onDragOver={handleDragOver}
                      type="special"
                      onSpecialRoundChange={handleSpecialRoundChange}
                      roundOptions={dynamicRoundOptions}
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
            <div className="mb-16 mt-8">
              {/* Back Button Row */}
              <div className="flex justify-center mb-6">
                <AnimatedButton
                  color="blue"
                  onClick={handleBack}
                >
                  Back
                </AnimatedButton>
              </div>

              {/* Generate Buttons Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                <div className="col-span-1">
                  <AnimatedButton
                    color="green"
                    onClick={() => handleGenerateDraw('Single Elimination')}
                    disabled={allPlayers.length === 0}
                    className="w-full"
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-lg">Single Elimination</span>
                      <span className="text-sm opacity-75">Knockout Tournament</span>
                    </div>
                  </AnimatedButton>
                </div>

                <div className="col-span-1">
                  <AnimatedButton
                    color="green"
                    onClick={() => handleGenerateDraw('Double Elimination')}
                    disabled={allPlayers.length === 0}
                    className="w-full"
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-lg">Double Elimination</span>
                      <span className="text-sm opacity-75">Two Chances</span>
                    </div>
                  </AnimatedButton>
                </div>

                <div className="col-span-1">
                  <AnimatedButton
                    color="green"
                    onClick={() => handleGenerateDraw('Round Robin')}
                    disabled={allPlayers.length === 0}
                    className="w-full"
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-lg">Round Robin</span>
                      <span className="text-sm opacity-75">Everyone Plays Everyone</span>
                    </div>
                  </AnimatedButton>
                </div>

                <div className="col-span-1">
                  <AnimatedButton
                    color="green"
                    onClick={() => handleGenerateDraw('Group Stage')}
                    disabled={allPlayers.length === 0}
                    className="w-full"
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-lg">Group Stage</span>
                      <span className="text-sm opacity-75">Multiple Groups</span>
                    </div>
                  </AnimatedButton>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default SeedingPage;