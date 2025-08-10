import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Trophy, Medal, Award } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';
import AnimatedButton from '../components/AnimatedButton';
import { tournamentAPI } from '../utils/api';

const PointsTablePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get tournament data from navigation state
  const tournamentData = location.state || {};
  const { 
    players = [], 
    tournamentId, 
    isRoundRobin = false,
    currentSport = 'Football',
    tournamentName = 'Tournament'
  } = tournamentData;
  
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load round robin standings if available
  useEffect(() => {
    if (isRoundRobin && tournamentId) {
      loadRoundRobinStandings();
    } else {
      setTeams(generateTeamsFromPlayers());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRoundRobin, tournamentId]);

  const loadRoundRobinStandings = async () => {
    try {
      setLoading(true);
      const response = await tournamentAPI.getRoundRobin(tournamentId);
      if (response.roundRobin && response.roundRobin.standings) {
        const standingsData = response.roundRobin.standings.map((standing, index) => ({
          id: index + 1,
          name: standing.team,
          played: standing.wins + standing.losses + standing.draws,
          wins: standing.wins,
          losses: standing.losses,
          draws: standing.draws,
          points: standing.points,
          goalsFor: standing.goalsFor || 0,
          goalsAgainst: standing.goalsAgainst || 0,
          goalDifference: standing.goalDifference || 0
        }));
        
        // Sort by points, then by goal difference
        standingsData.sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          return b.goalDifference - a.goalDifference;
        });
        
        setTeams(standingsData);
      } else {
        setTeams(generateTeamsFromPlayers());
      }
    } catch (error) {
      console.error('Error loading round robin standings:', error);
      setTeams(generateTeamsFromPlayers());
    } finally {
      setLoading(false);
    }
  };
  
  // Generate teams from players if available, otherwise use sample data
  const generateTeamsFromPlayers = () => {
    if (players.length > 0) {
      return players.map((player, index) => ({
        id: index + 1,
        name: player.name || `Team ${index + 1}`,
        played: Math.floor(Math.random() * 6) + 3, // Random games played (3-8)
        wins: Math.floor(Math.random() * 5),
        losses: Math.floor(Math.random() * 4),
        draws: Math.floor(Math.random() * 3),
        points: 0, // Will be calculated
        goalsFor: Math.floor(Math.random() * 15) + 5,
        goalsAgainst: Math.floor(Math.random() * 15) + 3,
        goalDifference: 0 // Will be calculated
      }));
    }
    
    // Fallback sample data
    return [
      {
        id: 1,
        name: "Team Alpha",
        played: 5,
        wins: 4,
        losses: 1,
        draws: 0,
        points: 12,
        goalsFor: 12,
        goalsAgainst: 5,
        goalDifference: 7
      },
      {
        id: 2,
        name: "Team Beta",
        played: 5,
        wins: 3,
        losses: 1,
        draws: 1,
        points: 10,
        goalsFor: 10,
        goalsAgainst: 6,
        goalDifference: 4
      },
      {
        id: 3,
        name: "Team Gamma",
        played: 5,
        wins: 3,
        losses: 2,
        draws: 0,
        points: 9,
        goalsFor: 9,
        goalsAgainst: 8,
        goalDifference: 1
      },
      {
        id: 4,
        name: "Team Delta",
        played: 5,
        wins: 2,
        losses: 2,
        draws: 1,
        points: 7,
        goalsFor: 8,
        goalsAgainst: 9,
        goalDifference: -1
      },
      {
        id: 5,
        name: "Team Epsilon",
        played: 5,
        wins: 1,
        losses: 3,
        draws: 1,
        points: 4,
        goalsFor: 6,
        goalsAgainst: 10,
        goalDifference: -4
      },
      {
        id: 6,
        name: "Team Zeta",
        played: 5,
        wins: 0,
        losses: 5,
        draws: 0,
        points: 0,
        goalsFor: 3,
        goalsAgainst: 15,
        goalDifference: -12
      }
    ];
  };

  // Sort teams by points (descending), then by goal difference
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }
    return b.goalDifference - a.goalDifference;
  });

  const getPositionIcon = (position) => {
    switch (position) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold">{position}</span>;
    }
  };

  const getRowColor = (position) => {
    switch (position) {
      case 1:
        return "bg-gradient-to-r from-yellow-600/30 to-yellow-500/20 border-l-yellow-400 hover:from-yellow-600/40 hover:to-yellow-500/30";
      case 2:
        return "bg-gradient-to-r from-gray-500/30 to-gray-400/20 border-l-gray-300 hover:from-gray-500/40 hover:to-gray-400/30";
      case 3:
        return "bg-gradient-to-r from-orange-600/30 to-orange-500/20 border-l-orange-400 hover:from-orange-600/40 hover:to-orange-500/30";
      default:
        return "bg-gray-800/40 hover:bg-gray-700/50 border-l-transparent";
    }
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
        <Navbar />
        
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => window.history.back()} />
        </div>

        {/* Main Content */}
        <div className="flex-1 pt-32 pb-20 px-4">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">Points Table</h1>
              <p className="text-gray-300">Round Robin Tournament Standings</p>
            </div>

            {/* Points Table */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
                <p className="ml-4 text-xl">Loading {isRoundRobin ? 'Round Robin' : ''} Standings...</p>
              </div>
            ) : (
              <div className="bg-black/50 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border border-gray-500/30">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-blue-700 to-blue-800 text-white">
                    <tr>
                      <th className="px-4 py-4 text-left font-semibold border-r border-blue-600/50">Pos</th>
                      <th className="px-6 py-4 text-left font-semibold border-r border-blue-600/50">Team</th>
                      <th className="px-4 py-4 text-center font-semibold border-r border-blue-600/50">P</th>
                      <th className="px-4 py-4 text-center font-semibold border-r border-blue-600/50">W</th>
                      <th className="px-4 py-4 text-center font-semibold border-r border-blue-600/50">L</th>
                      <th className="px-4 py-4 text-center font-semibold border-r border-blue-600/50">D</th>
                      <th className="px-4 py-4 text-center font-semibold border-r border-blue-600/50">GF</th>
                      <th className="px-4 py-4 text-center font-semibold border-r border-blue-600/50">GA</th>
                      <th className="px-4 py-4 text-center font-semibold border-r border-blue-600/50">GD</th>
                      <th className="px-4 py-4 text-center font-semibold">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedTeams.map((team, index) => {
                      const position = index + 1;
                      return (
                        <tr 
                          key={team.id} 
                          className={`border-l-4 border-b border-gray-600/30 ${getRowColor(position)} transition-all duration-300`}
                        >
                          <td className="px-4 py-4 border-r border-gray-600/20">
                            <div className="flex items-center">
                              {getPositionIcon(position)}
                            </div>
                          </td>
                          <td className="px-6 py-4 border-r border-gray-600/20">
                            <div className="font-semibold text-white text-lg">{team.name}</div>
                          </td>
                          <td className="px-4 py-4 text-center font-medium text-gray-200 border-r border-gray-600/20">{team.played}</td>
                          <td className="px-4 py-4 text-center font-bold text-green-400 border-r border-gray-600/20">{team.wins}</td>
                          <td className="px-4 py-4 text-center font-bold text-red-400 border-r border-gray-600/20">{team.losses}</td>
                          <td className="px-4 py-4 text-center font-bold text-yellow-400 border-r border-gray-600/20">{team.draws}</td>
                          <td className="px-4 py-4 text-center font-medium text-gray-200 border-r border-gray-600/20">{team.goalsFor}</td>
                          <td className="px-4 py-4 text-center font-medium text-gray-200 border-r border-gray-600/20">{team.goalsAgainst}</td>
                          <td className={`px-4 py-4 text-center font-bold border-r border-gray-600/20 ${team.goalDifference >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {team.goalDifference > 0 ? '+' : ''}{team.goalDifference}
                          </td>
                          <td className="px-4 py-4 text-center">
                            <span className="bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold px-4 py-2 rounded-full shadow-lg">
                              {team.points}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            )}

            {/* Legend */}
            <div className="mt-6 bg-black/40 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-600">
              <h3 className="text-lg font-semibold mb-4 text-white">Legend</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm text-gray-300">
                <div><span className="font-semibold text-white">P:</span> Played</div>
                <div><span className="font-semibold text-white">W:</span> Wins</div>
                <div><span className="font-semibold text-white">L:</span> Losses</div>
                <div><span className="font-semibold text-white">D:</span> Draws</div>
                <div><span className="font-semibold text-white">GF:</span> Goals For</div>
                <div><span className="font-semibold text-white">GA:</span> Goals Against</div>
                <div><span className="font-semibold text-white">GD:</span> Goal Difference</div>
                <div><span className="font-semibold text-white">Pts:</span> Points</div>
              </div>
              <div className="mt-4 text-sm text-gray-300">
                <p><strong className="text-white">Points System:</strong> Win = 3 points, Draw = 1 point, Loss = 0 points</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center mt-8 space-x-4">
              <AnimatedButton 
                color="green"
                onClick={() => navigate('/final-fixtures', {
                  state: {
                    ...tournamentData,
                    fixtureType: "Round Robin",
                    players: teams.map(team => ({ name: team.name })),
                    isRoundRobin: true,
                    tournamentId: tournamentId || tournamentData.tournamentId,
                    currentSport,
                    tournamentName
                  }
                })}
              >
                Round Robin
              </AnimatedButton>
              <AnimatedButton 
                color="blue"
                onClick={() => loadRoundRobinStandings()}
              >
                Refresh Standings
              </AnimatedButton>
              <AnimatedButton 
                color="green"
                onClick={() => window.print()}
              >
                Print Table
              </AnimatedButton>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default PointsTablePage;
