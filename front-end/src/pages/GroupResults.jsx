import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Trophy, Users, ArrowLeft } from 'lucide-react';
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

// GroupCard component
const groupColors = [
  'bg-[#FFD600] text-black', // Yellow
  'bg-[#7ED321] text-black', // Green
  'bg-[#00CFFF] text-black', // Blue
  'bg-[#FF61A6] text-black', // Pink
  'bg-[#FF8C00] text-black', // Orange
  'bg-[#A259FF] text-white', // Purple
];

function GroupCard({ groupName, teams, colorIndex }) {
  const colorClass = groupColors[colorIndex % groupColors.length];
  return (
    <div className="bg-black/60 backdrop-blur-lg rounded-2xl shadow-2xl border-2 border-gray-700/70 p-6 transition-all duration-300 hover:shadow-green-500/20">
      <div className="flex items-center mb-4">
        <Users className="text-[#7ED321] mr-3" size={24} />
        <h3 className="text-2xl font-bold text-white">GROUP {groupName}</h3>
      </div>
      <div className="flex font-bold text-gray-700 text-sm mb-2 px-2">
        <div className="flex-1">Team</div>
        <div className="w-8 text-center">W</div>
        <div className="w-8 text-center">D</div>
        <div className="w-8 text-center">L</div>
        <div className="w-14 text-center">Points</div>
      </div>
      <div className="space-y-3">
        {teams.map((team, index) => (
          <div 
            key={index}
            className={`flex items-center justify-between p-3 rounded-lg border border-gray-600/30 transition-all duration-200 hover:bg-opacity-90 ${colorClass}`}
          >
            <div className="flex items-center flex-1 min-w-0">
              <div className="w-8 h-8 bg-black/20 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                {index + 1}
              </div>
              <span className="font-semibold text-lg truncate">{team.name}</span>
            </div>
            <div className="w-8 text-center font-bold">{team.wins}</div>
            <div className="w-8 text-center font-bold">{team.draws}</div>
            <div className="w-8 text-center font-bold">{team.losses}</div>
            <div className="w-14 text-center font-extrabold text-black">{team.points}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const GroupResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get data from previous page or use mock data
  const {
    selectedSports = [],
    currentSport = 'Football',
    seedingData = {},
    players = [],
    tournamentId = null,
    tournamentName = ''
  } = location.state || {};

  const [tournamentPlayers, setTournamentPlayers] = useState([]);
  const [loadingPlayers, setLoadingPlayers] = useState(false);

  // Load players from database when component mounts
  useEffect(() => {
    const loadPlayersFromDatabase = async () => {
      if (tournamentId) {
        setLoadingPlayers(true);
        try {
          const response = await tournamentAPI.getPlayers(tournamentId);
          if (response.players && response.players.length > 0) {
            setTournamentPlayers(response.players);
          } else {
            setTournamentPlayers(players);
          }
        } catch (error) {
          console.error('Error loading players from database:', error);
          setTournamentPlayers(players);
        }
        setLoadingPlayers(false);
      } else {
        setTournamentPlayers(players);
      }
    };

    loadPlayersFromDatabase();
  }, [tournamentId, players]);

  // Generate groups from players if available
  const generateGroupsFromPlayers = () => {
    const playersToUse = tournamentPlayers.length > 0 ? tournamentPlayers : players;
    if (playersToUse.length === 0) {
      return mockGroups; // Fallback to mock data
    }

    // Create groups of 4 players each
    const groupSize = 4;
    const numGroups = Math.ceil(playersToUse.length / groupSize);
    const groups = [];

    for (let i = 0; i < numGroups; i++) {
      const groupPlayers = playersToUse.slice(i * groupSize, (i + 1) * groupSize);
      const group = {
        name: String.fromCharCode(65 + i), // A, B, C, etc.
        teams: groupPlayers.map(player => ({
          name: player.name,
          seed: player.seed,
          specialSeed: player.specialSeed,
          wins: Math.floor(Math.random() * 3),
          draws: Math.floor(Math.random() * 2),
          losses: Math.floor(Math.random() * 2),
          points: 0 // Will be calculated
        }))
      };

      // Calculate points for each team
      group.teams.forEach(team => {
        team.points = (team.wins * 3) + (team.draws * 1);
      });

      // Sort teams by points
      group.teams.sort((a, b) => b.points - a.points);

      groups.push(group);
    }

    return groups;
  };

  // Mock group data - fallback if no players available
  const mockGroups = [
    {
      name: 'A',
      teams: [
        { name: 'Team A1', wins: 3, draws: 0, losses: 0, points: 9 },
        { name: 'Team A2', wins: 2, draws: 0, losses: 1, points: 6 },
        { name: 'Team A3', wins: 1, draws: 0, losses: 2, points: 3 },
        { name: 'Team A4', wins: 0, draws: 0, losses: 3, points: 0 }
      ]
    },
    {
      name: 'B',
      teams: [
        { name: 'Team B1', wins: 2, draws: 1, losses: 0, points: 7 },
        { name: 'Team B2', wins: 1, draws: 2, losses: 0, points: 5 },
        { name: 'Team B3', wins: 1, draws: 1, losses: 1, points: 4 },
        { name: 'Team B4', wins: 0, draws: 1, losses: 2, points: 1 }
      ]
    },
    {
      name: 'C',
      teams: [
        { name: 'Team C1', wins: 2, draws: 2, losses: 0, points: 8 },
        { name: 'Team C2', wins: 2, draws: 0, losses: 2, points: 6 },
        { name: 'Team C3', wins: 0, draws: 2, losses: 2, points: 2 },
        { name: 'Team C4', wins: 0, draws: 1, losses: 3, points: 1 }
      ]
    },
    {
      name: 'D',
      teams: [
        { name: 'Team D1', wins: 3, draws: 0, losses: 0, points: 9 },
        { name: 'Team D2', wins: 1, draws: 1, losses: 1, points: 4 },
        { name: 'Team D3', wins: 1, draws: 0, losses: 2, points: 3 },
        { name: 'Team D4', wins: 0, draws: 1, losses: 2, points: 1 }
      ]
    },
    {
      name: 'E',
      teams: [
        { name: 'Team E1', wins: 2, draws: 0, losses: 1, points: 6 },
        { name: 'Team E2', wins: 1, draws: 2, losses: 0, points: 5 },
        { name: 'Team E3', wins: 1, draws: 1, losses: 1, points: 4 },
        { name: 'Team E4', wins: 0, draws: 2, losses: 1, points: 2 }
      ]
    },
    {
      name: 'F',
      teams: [
        { name: 'Team F1', wins: 2, draws: 1, losses: 0, points: 7 },
        { name: 'Team F2', wins: 2, draws: 0, losses: 1, points: 6 },
        { name: 'Team F3', wins: 1, draws: 0, losses: 2, points: 3 },
        { name: 'Team F4', wins: 0, draws: 1, losses: 2, points: 1 }
      ]
    }
  ];

  // Use generated groups or fallback to mock data
  const [groups] = useState(() => generateGroupsFromPlayers());

  // Show loading state if players are being loaded from database
  if (loadingPlayers) {
    return (
      <div className="w-full min-h-screen relative text-white flex items-center justify-center bg-black">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Loading tournament players...</h2>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  const handleGenerateDraw = () => {
    // Generate matches for each group (round robin within group)
    const matches = [];
    const groupNames = groups.map(g => g.name);
    let matchId = 1;
    groups.forEach(group => {
      const teams = group.teams;
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          matches.push({
            id: matchId++,
            group: group.name,
            team1: teams[i].name,
            team2: teams[j].name,
            date: new Date().toISOString(),
            time: '10:00 AM',
            result: 'TBD',
          });
        }
      }
    });
    // Navigate to group stage matches page with group results
    navigate('/group-stage-matches', {
      state: {
        tournamentName,
        currentSport,
        matches,
        groups: groupNames,
        seedingData
      }
    });
  };

  const handleBack = () => {
    navigate(-1);
  };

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
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/seeding')} />
        </div>

        {/* Main Content */}
        <main className="flex-1 p-4 pb-20">
          <div className="max-w-[1920px] mx-auto">
            {/* Page Header */}
            <div className="flex items-center justify-between mb-8">
              {/* Removed Back to Seeding button */}
            </div>

            <div className="text-center mb-12">
              <h1 className="text-3xl lg:text-4xl font-bold mb-3 text-gray-400">GROUP STAGE RESULTS</h1>
              <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-3">
                {currentSport.toUpperCase()}
              </h2>
              <p className="text-lg text-gray-300 max-w-3xl mx-auto">
                Review the group stage standings and points before proceeding to the knockout phase.
              </p>
            </div>

            {/* Groups Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {groups.map((group, idx) => (
                <GroupCard 
                  key={group.name}
                  groupName={group.name}
                  teams={group.teams}
                  colorIndex={idx}
                />
              ))}
            </div>

            {/* Instructions */}
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-blue-300 mb-3">Group Stage Summary:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-blue-200">
                <div>
                  <p className="mb-2">• Top 2 teams from each group advance to knockout stage</p>
                  <p className="mb-2">• Points are awarded: Win (3pts), Draw (1pt), Loss (0pts)</p>
                </div>
                <div>
                  <p className="mb-2">• Teams are ranked by total points earned</p>
                  <p className="mb-2">• Ready to generate knockout fixtures</p>
                </div>
              </div>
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

export default GroupResults;
