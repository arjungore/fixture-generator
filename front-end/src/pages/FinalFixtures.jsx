import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Edit3, ArrowLeft, Shield, Trophy, X, BarChart3 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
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

// Group colors for visual distinction
const groupColors = [
  '#FF3366', // Red
  '#7ED321', // Green  
  '#3366FF', // Blue
  '#FF9933', // Orange
  '#9933FF', // Purple
  '#33CCFF', // Cyan
];

// Match rounds mapping
const matchRounds = {
  8: 'Quarter Finals',
  4: 'Semi Finals',
  2: 'Finals'
};

// FixtureCard component
function FixtureCard({ fixture, index, onUpdateResult, onEditFixture, fixturesLength }) {
  const team1Color = groupColors[index % groupColors.length];
  const team2Color = groupColors[(index + 1) % groupColors.length];
  const [showResultModal, setShowResultModal] = useState(false);

  const ResultModal = () => (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex items-center justify-center z-50">
      <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Update Match Result</h3>
          <button 
            onClick={() => setShowResultModal(false)}
            className="text-gray-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={() => {
              onUpdateResult(fixture.id, fixture.team1);
              setShowResultModal(false);
            }}
            className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold flex items-center justify-center space-x-2"
          >
            <span>{fixture.team1} Wins</span>
            <Trophy size={18} />
          </button>
          
          <button
            onClick={() => {
              onUpdateResult(fixture.id, fixture.team2);
              setShowResultModal(false);
            }}
            className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold flex items-center justify-center space-x-2"
          >
            <span>{fixture.team2} Wins</span>
            <Trophy size={18} />
          </button>
          
          <button
            onClick={() => {
              onUpdateResult(fixture.id, 'draw');
              setShowResultModal(false);
            }}
            className="w-full py-3 px-4 rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-semibold"
          >
            Match Draw
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative bg-black/80 rounded-2xl shadow-2xl border border-gray-700/50 p-6 mb-6 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/20 max-w-5xl mx-auto min-h-[100px]">
      {showResultModal && <ResultModal />}

      {/* Match Status Badge */}
      <div className="absolute top-3 left-6">
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
          fixture.result === 'TBD' 
            ? 'bg-yellow-500 text-black'
            : fixture.result === 'draw'
            ? 'bg-gray-500 text-white'
            : 'bg-[#7ED321] text-black'
        }`}>
          {fixture.result === 'TBD' 
            ? 'Upcoming'
            : fixture.result === 'draw'
            ? 'Draw'
            : `Winner: ${fixture.result}`}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="absolute top-3 right-6 flex space-x-2">
        <button
          onClick={() => setShowResultModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-full font-semibold transition-all duration-200 hover:scale-105 text-sm"
        >
          Update Result
        </button>
        <button
          onClick={() => onEditFixture(fixture.id)}
          className="bg-white/10 hover:bg-white/20 border border-white/30 text-white px-4 py-1.5 rounded-full font-semibold transition-all duration-200 hover:scale-105 text-sm"
        >
          Edit Details
        </button>
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-between mt-8 mb-4">
        {/* Team 1 Section */}
        <div className="flex items-center space-x-4 w-1/3">
          <div 
            className={`w-14 h-14 rounded-lg flex items-center justify-center border-3 shadow-lg ${
              fixture.result === fixture.team1 ? 'ring-4 ring-yellow-400 ring-opacity-50' : ''
            }`}
            style={{ borderColor: team1Color, backgroundColor: `${team1Color}20` }}
          >
            <Shield size={28} style={{ color: team1Color }} />
          </div>
          <div className="flex flex-col">
            <h3 
              className="text-xl font-bold tracking-wide"
              style={{ color: team1Color }}
            >
              {fixture.team1}
            </h3>
            <div className="text-gray-400 text-xs">HOME</div>
          </div>
        </div>

        {/* VS Section */}
        <div className="flex flex-col items-center w-1/3 justify-center">
          <div className="relative mb-2">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg blur-lg"></div>
            <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl shadow-lg">
              <span className="text-2xl font-extrabold tracking-widest">VS</span>
            </div>
          </div>
        </div>

        {/* Team 2 Section */}
        <div className="flex items-center justify-end space-x-4 w-1/3">
          <div className="flex flex-col text-right">
            <h3 
              className="text-xl font-bold tracking-wide"
              style={{ color: team2Color }}
            >
              {fixture.team2}
            </h3>
            <div className="text-gray-400 text-xs">AWAY</div>
          </div>
          <div 
            className={`w-14 h-14 rounded-lg flex items-center justify-center border-3 shadow-lg ${
              fixture.result === fixture.team2 ? 'ring-4 ring-yellow-400 ring-opacity-50' : ''
            }`}
            style={{ borderColor: team2Color, backgroundColor: `${team2Color}20` }}
          >
            <Shield size={28} style={{ color: team2Color }} />
          </div>
        </div>
      </div>

      {/* Bottom Details + Date/Time */}
      <div className="flex flex-row items-center justify-center pt-3 border-t border-gray-700/50 space-x-4">
        <div className="bg-gray-800/50 rounded-lg px-4 py-1">
          <span className="text-gray-300 text-xs font-medium">
            Match #{fixture.id} • {matchRounds[fixturesLength] || 'Round of ' + fixturesLength}
          </span>
        </div>
        <div className="bg-black/40 rounded-lg px-4 py-2 border border-gray-600/50">
          <div className="flex items-center space-x-3 text-gray-300 text-sm">
            <div className="flex items-center space-x-1">
              <Calendar size={14} className="text-blue-400" />
              <span className="font-semibold">{new Date(fixture.date).toLocaleDateString()}</span>
            </div>
            <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
            <div className="flex items-center space-x-1">
              <Clock size={14} className="text-green-400" />
              <span className="font-semibold">{fixture.time}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const FinalFixtures = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  console.log('Location state:', location.state); // Debug log

  // Get data from previous page
  const { 
    currentSport = 'Football',
    tournamentName = 'Tournament',
    fixtures: initialFixtures = [],
    players: playersData = [],
    tournamentId,
    isRoundRobin = false
  } = location.state || {};

  console.log('Initial fixtures:', initialFixtures); // Debug log
  console.log('Is Round Robin:', isRoundRobin);
  console.log('Tournament ID:', tournamentId);
  console.log('Players:', playersData);

  // Initialize fixtures based on tournament type
  const [fixtures, setFixtures] = useState(() => {
    // For round robin, start with empty array and load from database
    if (isRoundRobin) {
      return [];
    }
    
    // For other tournament types, use initial fixtures or fallback to dummy data
    if (initialFixtures.length > 0) {
      return initialFixtures;
    }
    
    return [
      {
        id: 1,
        team1: 'Team A1',
        team2: 'Team B2',
        date: '2024-03-15',
        time: '14:00',
        result: 'TBD'
      },
      {
        id: 2,
        team1: 'Team C1',
        team2: 'Team D2',
        date: '2024-03-15',
        time: '16:30',
        result: 'TBD'
      },
      {
        id: 3,
        team1: 'Team E1',
        team2: 'Team F2',
        date: '2024-03-15',
        time: '19:00',
        result: 'TBD'
      },
      {
        id: 4,
        team1: 'Team B1',
        team2: 'Team A2',
        date: '2024-03-16',
        time: '14:00',
        result: 'TBD'
      }
    ];
  });

  // Round Robin specific state
  const [loading, setLoading] = useState(false);

  console.log('Current fixtures:', fixtures); // Debug log

  // Load or create round robin tournament
  useEffect(() => {
    console.log('FinalFixtures useEffect - isRoundRobin:', isRoundRobin, 'tournamentId:', tournamentId);
    if (isRoundRobin && tournamentId) {
      loadRoundRobinTournament();
    } else {
      console.log('Skipping round robin load - missing data:', { isRoundRobin, tournamentId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRoundRobin, tournamentId]);

  const loadRoundRobinTournament = async () => {
    try {
      setLoading(true);
      console.log('Loading round robin tournament for ID:', tournamentId);
      
      // First, ensure we have players data - load from database if needed
      let players = playersData;
      console.log('Initial players data:', players);
      
      if (!players || players.length === 0) {
        try {
          console.log('Loading players from database...');
          const playersResponse = await tournamentAPI.getPlayers(tournamentId);
          if (playersResponse.players && playersResponse.players.length > 0) {
            players = playersResponse.players;
            console.log('Loaded players from database:', players);
          }
        } catch (error) {
          console.error('Error loading players from database:', error);
        }
      }
      
      // Try to get existing round robin data
      console.log('Checking for existing round robin data...');
      const response = await tournamentAPI.getRoundRobin(tournamentId);
      console.log('Round robin response:', response);
      
      if (response && response.matches && response.matches.length > 0) {
        // Use existing data
        console.log('Using existing round robin data');
        setFixtures(response.matches.map((match, index) => ({
          id: index + 1,
          team1: match.team1,
          team2: match.team2,
          result: match.result || 'TBD',
          score1: match.score1 || 0,
          score2: match.score2 || 0,
          date: '2024-03-15',
          time: '14:00'
        })));
      } else if (players && players.length > 0) {
        // Create new round robin tournament with actual players
        console.log('No existing data, creating new round robin with players:', players);
        await createRoundRobinTournament(players);
      } else {
        console.warn('No players available to create round robin tournament');
      }
    } catch (error) {
      console.error('Error loading round robin tournament:', error);
    } finally {
      setLoading(false);
    }
  };

  const createRoundRobinTournament = async (playersToUse = playersData) => {
    try {
      console.log('Creating round robin tournament with players:', playersToUse);
      console.log('Tournament ID:', tournamentId);
      console.log('API URL will be:', `http://localhost:5000/api/tournaments/${tournamentId}/round-robin`);
      
      if (!tournamentId) {
        console.error('No tournament ID available');
        alert('Error: No tournament ID found. Please try again.');
        return;
      }
      
      if (!playersToUse || playersToUse.length < 2) {
        console.error('Not enough players:', playersToUse);
        alert('Error: At least 2 players are required for round robin.');
        return;
      }
      
      setLoading(true);
      const response = await tournamentAPI.createRoundRobin(tournamentId, { players: playersToUse });
      console.log('Round robin response:', response);
      
      if (response && response.matches) {
        console.log('Setting fixtures:', response.matches);
        setFixtures(response.matches.map((match, index) => ({
          id: index + 1,
          team1: match.team1,
          team2: match.team2,
          result: match.result || 'TBD',
          score1: match.score1 || 0,
          score2: match.score2 || 0,
          date: '2024-03-15',
          time: '14:00'
        })));
      } else {
        console.error('Invalid response format:', response);
        alert('Error: Failed to create round robin fixtures. Please try again.');
      }
    } catch (error) {
      console.error('Error creating round robin tournament:', error);
      alert(`Error creating fixtures: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateResult = async (fixtureId, result) => {
    if (isRoundRobin && tournamentId) {
      // Handle round robin match result update
      try {
        const fixture = fixtures.find(f => f.id === fixtureId);
        if (!fixture) return;

        let matchResult;
        let score1 = 0, score2 = 0;

        if (result === 'draw') {
          matchResult = 'draw';
          score1 = 1;
          score2 = 1;
        } else if (result === fixture.team1) {
          matchResult = fixture.team1;
          score1 = 3;
          score2 = 0;
        } else if (result === fixture.team2) {
          matchResult = fixture.team2;
          score1 = 0;
          score2 = 3;
        }

        // Update in database
        await tournamentAPI.updateRoundRobinMatch(tournamentId, fixture.id, {
          team1Score: score1,
          team2Score: score2,
          result: matchResult
        });

        // Update local state
        setFixtures(prevFixtures => 
          prevFixtures.map(f => 
            f.id === fixtureId 
              ? { ...f, result: matchResult, score1, score2 }
              : f
          )
        );

      } catch (error) {
        console.error('Error updating round robin match:', error);
      }
    } else {
      // Regular fixture update
      setFixtures(prevFixtures => 
        prevFixtures.map(fixture => 
          fixture.id === fixtureId 
            ? { ...fixture, result }
            : fixture
        )
      );
    }
  };

  const handleEditFixture = (fixtureId) => {
    // Navigate to edit fixture page or show modal
    console.log('Edit fixture:', fixtureId);
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen w-full relative text-white overflow-x-hidden">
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
          <BackArrow onClick={() => navigate(-1)} />
        </div>
        <div className="container mx-auto px-4 py-8">
          {/* Tournament Info */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <button
                onClick={handleBack}
                className="flex items-center space-x-2 text-gray-400 hover:text-white mb-4"
              >
                <ArrowLeft size={20} />
                <span>Back</span>
              </button>
              <h1 className="text-4xl font-bold mb-2 text-white">{tournamentName}</h1>
              <p className="text-gray-400">
                {isRoundRobin ? 'Round Robin Tournament' : (matchRounds[fixtures.length] || 'Round of ' + fixtures.length)} • {currentSport}
              </p>
            </div>
          </div>

          {/* Fixtures List */}
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
              <p className="ml-4 text-xl">Loading {isRoundRobin ? 'Round Robin' : ''} Fixtures...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {fixtures.map((fixture, index) => (
                <FixtureCard
                  key={fixture.id}
                  fixture={fixture}
                  index={index}
                  onUpdateResult={handleUpdateResult}
                  onEditFixture={handleEditFixture}
                  fixturesLength={fixtures.length}
                />
              ))}
              
              {fixtures.length === 0 && !loading && (
                <div className="text-center py-12">
                  <p className="text-xl text-gray-400">No fixtures available</p>
                  <p className="text-gray-500 mt-2">
                    {isRoundRobin ? 'Create a round robin tournament to generate fixtures' : 'Add players to generate fixtures'}
                  </p>
                  {isRoundRobin && playersData && playersData.length > 0 && (
                    <div className="mt-4">
                      <p className="text-gray-300 mb-4">Found {playersData.length} players available</p>
                      <AnimatedButton
                        color="green"
                        onClick={() => createRoundRobinTournament(playersData)}
                      >
                        Create Round Robin Fixtures
                      </AnimatedButton>
                    </div>
                  )}
                  {isRoundRobin && (!playersData || playersData.length === 0) && (
                    <div className="mt-4">
                      <p className="text-red-400">No players available. Please upload players first.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Round Robin Actions - Below Fixtures */}
          {isRoundRobin && (
            <div className="flex justify-center mt-8 mb-8">
              <AnimatedButton
                color="blue"
                onClick={() => navigate('/points-table', { 
                  state: { 
                    tournamentId: tournamentId,
                    isRoundRobin: true,
                    players: playersData,
                    currentSport,
                    tournamentName
                  }
                })}
              >
                <BarChart3 size={20} className="mr-2" />
                View Points Table
              </AnimatedButton>
            </div>
          )}
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default FinalFixtures;
