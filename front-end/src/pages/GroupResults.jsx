import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Trophy, Users, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';
import tournamentAPI from '../utils/api';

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
function GroupCard({ groupName, teams, qualifiersPerGroup = 2 }) {
  // Sort teams by points (descending), then by wins (descending)
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return a.losses - b.losses; // Fewer losses is better
  });
  
  return (
    <div className="bg-black/60 backdrop-blur-lg rounded-2xl shadow-2xl border-2 border-gray-700/70 p-6 transition-all duration-300 hover:shadow-green-500/20">
      <div className="flex items-center mb-4">
        <Users className="text-[#7ED321] mr-3" size={24} />
        <h3 className="text-2xl font-bold text-white">GROUP {groupName}</h3>
        <div className="ml-auto bg-blue-600/20 border border-blue-400/50 rounded-full px-3 py-1">
          <span className="text-blue-300 text-xs font-semibold">
            Top {qualifiersPerGroup} Qualify 🏆
          </span>
        </div>
      </div>
      
      {/* Table Header */}
      <div className="bg-gray-800/60 rounded-lg p-3 mb-2">
        <div className="grid grid-cols-[30px_1fr_40px_40px_40px_40px_50px] gap-2 text-gray-300 text-xs font-bold text-center">
          <div></div>
          <div className="text-left pl-2">TEAM</div>
          <div>M</div>
          <div>W</div>
          <div>L</div>
          <div>D</div>
          <div>PTS</div>
        </div>
      </div>
      
      {/* Team Rows */}
      <div className="space-y-1">
        {sortedTeams.map((team, index) => {
          const isQualified = index < qualifiersPerGroup;
          const matchesPlayed = team.wins + team.losses + (team.draws || 0);
          
          return (
            <div key={index} className="relative">
              {/* Qualifying indicator line */}
              {isQualified && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500 rounded-l-lg"></div>
              )}
              
              <div className={`grid grid-cols-[30px_1fr_40px_40px_40px_40px_50px] gap-2 p-3 rounded-lg border border-gray-600/30 transition-all duration-200 hover:bg-gray-700/30 ${
                isQualified ? 'bg-green-500/10 border-green-500/30 pl-4' : 'bg-gray-800/20'
              }`}>
                <div className="text-center">
                  <div className="w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center text-white text-xs font-bold">
                    {index + 1}
                  </div>
                </div>
                <div className="flex items-center text-white font-semibold text-sm truncate pl-2">
                  {team.name}
                </div>
                <div className="text-center text-white font-bold text-sm">{matchesPlayed}</div>
                <div className="text-center text-white font-bold text-sm">{team.wins}</div>
                <div className="text-center text-white font-bold text-sm">{team.losses}</div>
                <div className="text-center text-white font-bold text-sm">{team.draws || 0}</div>
                <div className="text-center text-white font-extrabold text-sm">{team.points}</div>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Qualification line legend */}
      <div className="mt-4 flex items-center text-xs text-gray-400">
        <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
        <span>Qualified for Knockout Stage</span>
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
    tournamentName = '',
    groupConfig = null
  } = location.state || {};

  const [tournamentPlayers, setTournamentPlayers] = useState([]);
  const [loadingPlayers, setLoadingPlayers] = useState(false);
  const [groups, setGroups] = useState([]);
  const [loadingGroupStage, setLoadingGroupStage] = useState(false);
  const [hasGeneratedDraw, setHasGeneratedDraw] = useState(false); // Track if draw is generated

  // Generate test groups if no data is available (for immediate testing)
  useEffect(() => {
    if (groups.length === 0 && !loadingPlayers && !loadingGroupStage && 
        (!tournamentId && players.length === 0 && tournamentPlayers.length === 0)) {
      console.log('No data available, generating test groups');
      const testGroups = [
        {
          name: 'A',
          teams: [
            { name: 'Team A1', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team A2', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team A3', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team A4', wins: 0, draws: 0, losses: 0, points: 0 }
          ]
        },
        {
          name: 'B',
          teams: [
            { name: 'Team B1', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team B2', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team B3', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team B4', wins: 0, draws: 0, losses: 0, points: 0 }
          ]
        }
      ];
      setGroups(testGroups);
    }
  }, [groups.length, loadingPlayers, loadingGroupStage, tournamentId, players.length, tournamentPlayers.length]);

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

  // Load group stage data or generate groups from players
  useEffect(() => {
    const loadGroupStageData = async () => {
      console.log('Loading group stage data...');
      console.log('Tournament ID:', tournamentId);
      console.log('Tournament Players:', tournamentPlayers);
      console.log('Players from props:', players);
      console.log('Loading players:', loadingPlayers);

      if (loadingPlayers) {
        console.log('Still loading players, skipping group stage load');
        return;
      }

      setLoadingGroupStage(true);
      
      try {
        if (tournamentId) {
          console.log('Attempting to load group stage data from database...');
          const groupStageData = await tournamentAPI.getGroupStageData(tournamentId);
          console.log('Group stage data from database:', groupStageData);
          
          if (groupStageData?.groups && groupStageData.groups.length > 0) {
            // Convert database format to display format
            const displayGroups = groupStageData.groups.map(group => ({
              name: group.name,
              teams: group.standings.map(standing => ({
                name: standing.playerName,
                wins: standing.wins,
                draws: standing.draws,
                losses: standing.losses,
                points: standing.points
              }))
            }));
            console.log('Setting groups from database:', displayGroups);
            setGroups(displayGroups);
            
            // Check if matches have been generated (draw has been created)
            if (groupStageData?.matches && groupStageData.matches.length > 0) {
              console.log('Found existing matches, draw has been generated');
              setHasGeneratedDraw(true);
            } else {
              console.log('Groups exist but no matches found, draw not generated yet');
              setHasGeneratedDraw(false);
            }
          } else {
            console.log('No group stage data in database, generating from players...');
            // Generate groups from players if no group stage data exists
            const generatedGroups = generateGroupsFromPlayers();
            console.log('Generated groups:', generatedGroups);
            setGroups(generatedGroups);
            setHasGeneratedDraw(false); // No draw generated yet
          }
        } else {
          console.log('No tournament ID, generating groups from players...');
          const generatedGroups = generateGroupsFromPlayers();
          console.log('Generated groups (no tournament ID):', generatedGroups);
          setGroups(generatedGroups);
          setHasGeneratedDraw(false); // No tournament yet, so no draw
        }
      } catch (error) {
        console.error('Error loading group stage data:', error);
        // Fallback to generating groups from players
        console.log('Fallback: generating groups from players...');
        const generatedGroups = generateGroupsFromPlayers();
        console.log('Fallback generated groups:', generatedGroups);
        setGroups(generatedGroups);
      } finally {
        setLoadingGroupStage(false);
      }
    };

    // Helper function to generate groups from players
    const generateGroupsFromPlayers = () => {
      const playersToUse = tournamentPlayers.length > 0 ? tournamentPlayers : players;
      console.log('Players to use for group generation:', playersToUse);
      console.log('Group config:', groupConfig);
      
      // Mock group data - fallback if no players available
      const mockGroups = [
        {
          name: 'A',
          teams: [
            { name: 'Team A1', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team A2', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team A3', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team A4', wins: 0, draws: 0, losses: 0, points: 0 }
          ]
        },
        {
          name: 'B',
          teams: [
            { name: 'Team B1', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team B2', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team B3', wins: 0, draws: 0, losses: 0, points: 0 },
            { name: 'Team B4', wins: 0, draws: 0, losses: 0, points: 0 }
          ]
        }
      ];

      if (playersToUse.length === 0) {
        console.log('No players available, using mock groups');
        return mockGroups; // Fallback to mock data
      }

      // Use group configuration if available, otherwise default values
      const numGroups = groupConfig?.numberOfGroups || Math.ceil(playersToUse.length / 4);
      const playersPerGroup = groupConfig?.playersPerGroup || Math.floor(playersToUse.length / numGroups);
      
      console.log(`Creating ${numGroups} groups with ${playersPerGroup} players per group from ${playersToUse.length} total players`);

      const groups = [];

      for (let i = 0; i < numGroups; i++) {
        const startIndex = i * playersPerGroup;
        const endIndex = Math.min(startIndex + playersPerGroup, playersToUse.length);
        const groupPlayers = playersToUse.slice(startIndex, endIndex);
        
        const group = {
          name: String.fromCharCode(65 + i), // A, B, C, etc.
          teams: groupPlayers.map(player => ({
            name: player.name || player.playerName || `Player ${i + 1}`,
            seed: player.seed,
            specialSeed: player.specialSeed,
            wins: 0,  // Start with 0 wins
            draws: 0, // Start with 0 draws
            losses: 0, // Start with 0 losses
            points: 0 // Start with 0 points
          }))
        };

        // No need to calculate points initially as everything is 0
        groups.push(group);
      }

      console.log('Final generated groups:', groups);
      return groups;
    };

    loadGroupStageData();
  }, [tournamentId, loadingPlayers, tournamentPlayers, players, groupConfig, location.state?.timestamp]);

  // Show loading state if players are being loaded from database
  if (loadingPlayers || loadingGroupStage) {
    return (
      <div className="w-full min-h-screen relative text-white flex items-center justify-center bg-black">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">
            {loadingPlayers ? 'Loading tournament players...' : 'Loading group stage data...'}
          </h2>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  // Function to save groups only (first step)
  const handleSaveGroups = async () => {
    console.log('Save Groups clicked!');
    console.log('Tournament ID:', tournamentId);
    console.log('Groups:', groups);
    
    let actualTournamentId = tournamentId;
    
    // If no tournament ID, create the tournament first
    if (!actualTournamentId) {
      try {
        console.log('No tournament ID found, creating tournament...');
        
        // Get tournament data from localStorage or use defaults
        const tournamentDraft = JSON.parse(localStorage.getItem('tournamentDraft') || '{}');
        
        // Ensure we have at least one sport selected
        const sportsToUse = selectedSports.length > 0 ? selectedSports : [currentSport || 'Football'];
        
        const tournamentData = {
          name: tournamentName || tournamentDraft.name || 'New Tournament',
          image: tournamentDraft.image || 'https://t4.ftcdn.net/jpg/06/11/16/57/360_F_611165726_ZFyJWXgo1KfS0JRkqfP5OhJU3pYVLjow.jpg',
          startDate: new Date(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
          location: 'TBD',
          numberOfParticipants: players.length,
          sportsSelected: sportsToUse.map(sport => ({
            sportName: sport, // Changed from 'name' to 'sportName'
            fixtureType: 'group',
            numberOfTeams: players.length
          }))
        };
        
        console.log('Creating tournament with data:', tournamentData);
        const createdTournament = await tournamentAPI.create(tournamentData);
        actualTournamentId = createdTournament._id;
        console.log('Tournament created successfully with ID:', actualTournamentId);
        
        // Clear the draft since we've created the actual tournament
        localStorage.removeItem('tournamentDraft');
        
      } catch (error) {
        console.error('Error creating tournament:', error);
        alert('Failed to create tournament: ' + error.message);
        return;
      }
    }

    // Now create the complete group stage with matches (one-time generation)
    try {
      console.log('Creating complete group stage with matches...');
      
      // Generate matches for each group (round robin within group)
      const matches = [];
      let matchId = 1;
      groups.forEach(group => {
        const teams = group.teams;
        
        // Generate round robin matches within the group
        for (let i = 0; i < teams.length; i++) {
          for (let j = i + 1; j < teams.length; j++) {
            matches.push({
              id: matchId++,
              group: group.name,
              team1: teams[i].name,
              team2: teams[j].name,
              result: 'TBD',
              date: new Date().toISOString(),
              time: '10:00 AM'
            });
          }
        }
      });

      // Prepare group stage configuration
      const groupStageConfig = {
        numberOfGroups: groups.length,
        playersPerGroup: groups[0]?.teams?.length || 4,
        pointSystem: {
          win: 3,
          draw: 1,
          loss: 0
        }
      };

      // Convert groups to database format with initial 0 scores
      const groupsData = groups.map(group => ({
        name: group.name,
        standings: group.teams.map(team => ({
          playerName: team.name,
          wins: 0,
          draws: 0,
          losses: 0,
          points: 0
        }))
      }));

      console.log('Calling createGroupStage API with complete data...');
      await tournamentAPI.createGroupStage(actualTournamentId, {
        config: groupStageConfig,
        groups: groupsData,
        matches: matches
      });

      console.log('Group stage created successfully with matches');
      
      // Navigate to matches page with the generated data
      navigate('/group-stage-matches', {
        state: {
          selectedSports,
          currentSport,
          seedingData,
          players,
          tournamentId: actualTournamentId,
          tournamentName,
          groupConfig,
          matches: matches,
          groups: groups.map(g => g.name)
        }
      });
      
    } catch (error) {
      console.error('Error creating group stage:', error);
      alert('Failed to create group stage: ' + error.message);
    }
  };

  // Function to generate draw (second step - creates matches)
  const handleGenerateDraw = async () => {
    console.log('Generate Draw clicked!');
    console.log('Tournament ID:', tournamentId);
    console.log('Has Generated Draw:', hasGeneratedDraw);
    
    if (!tournamentId) {
      alert('Tournament ID is required to generate draw');
      return;
    }

    // If draw is already generated, just navigate to matches page
    if (hasGeneratedDraw) {
      console.log('Draw already generated, loading existing matches...');
      try {
        const groupStageData = await tournamentAPI.getGroupStageData(tournamentId);
        navigate('/group-stage-matches', {
          state: {
            selectedSports,
            currentSport,
            seedingData,
            players,
            tournamentId,
            tournamentName,
            groupConfig,
            matches: groupStageData.matches || [],
            groups: groups.map(g => g.name)
          }
        });
      } catch (error) {
        console.error('Error loading existing matches:', error);
        alert('Failed to load matches: ' + error.message);
      }
      return;
    }

    try {
      console.log('Generating matches for existing groups...');
      
      // Generate matches for each group (round robin within group)
      const matches = [];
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
              status: 'pending'
            });
          }
        }
      });

      console.log('Generated matches:', matches);

      // Save the complete group stage data (groups + matches)
      console.log('Saving complete group stage data with matches...');
      
      const groupStageConfig = {
        numberOfGroups: groups.length,
        playersPerGroup: groups[0]?.teams?.length || 4,
        pointSystem: {
          win: 3,
          draw: 1,
          loss: 0
        }
      };

      // Convert groups to database format
      const groupsData = groups.map(group => ({
        name: group.name,
        standings: group.teams.map(team => ({
          playerName: team.name,
          wins: team.wins || 0,
          draws: team.draws || 0,
          losses: team.losses || 0,
          points: team.points || 0
        }))
      }));

      await tournamentAPI.createGroupStage(tournamentId, {
        config: groupStageConfig,
        groups: groupsData,
        matches: matches
      });

      console.log('Group stage data with matches saved successfully');
      
      // Navigate to group stage matches page
      navigate('/group-stage-matches', {
        state: {
          selectedSports,
          currentSport,
          seedingData,
          players: tournamentPlayers.length > 0 ? tournamentPlayers : players,
          tournamentId: tournamentId,
          tournamentName,
          groupConfig,
          groups: groups.map(g => g.name),
          matches
        }
      });
      
    } catch (error) {
      console.error('Error generating draw:', error);
      alert('Failed to generate draw: ' + error.message);
    }
  };

  // Function to advance qualifying teams to knockout stage
  const handleKnockoutMatches = async () => {
    console.log('Knockout Matches clicked!');
    console.log('Groups:', groups);
    console.log('Group Config:', groupConfig);
    
    const qualifiersPerGroup = groupConfig?.qualifiersPerGroup || 2;
    const qualifyingTeams = [];
    
    // Get top qualifiers from each group
    groups.forEach(group => {
      // Sort teams by points (descending), then by wins (descending)
      const sortedTeams = [...group.teams].sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.wins !== a.wins) return b.wins - a.wins;
        return a.losses - b.losses; // Fewer losses is better
      });
      
      // Take top qualifiers
      const groupQualifiers = sortedTeams.slice(0, qualifiersPerGroup);
      groupQualifiers.forEach((team, index) => {
        qualifyingTeams.push({
          name: team.name,
          groupName: group.name,
          groupPosition: index + 1,
          points: team.points,
          wins: team.wins,
          draws: team.draws,
          losses: team.losses
        });
      });
    });
    
    console.log('Qualifying teams:', qualifyingTeams);
    
    try {
      // Save qualifiers to database if we have a tournamentId
      if (tournamentId) {
        console.log('Saving qualifiers to database...');
        await tournamentAPI.saveKnockoutQualifiers(tournamentId, qualifyingTeams);
        console.log('Qualifiers saved successfully');
        
        // Format players for both database storage and direct passing
        const formattedPlayers = qualifyingTeams.map((team) => ({
          name: team.name
        }));
        
        // Navigate to single elimination with both tournamentId AND players
        navigate('/single-elimination', {
          state: {
            tournamentName,
            sport: currentSport,
            fixtureType: "Single Elimination",
            numberOfPlayers: formattedPlayers.length.toString(),
            seeds: "No",
            tournamentId: tournamentId, // Pass tournamentId to load from database
            selectedSports: [currentSport],
            isFromKnockout: true,
            players: formattedPlayers // Also pass players directly as backup
          }
        });
      } else {
        // Fallback: pass players directly if no tournamentId
        const formattedPlayers = qualifyingTeams.map((team) => ({
          name: team.name
        }));
        
        navigate('/single-elimination', {
          state: {
            tournamentName,
            sport: currentSport,
            fixtureType: "Single Elimination",
            numberOfPlayers: formattedPlayers.length.toString(),
            seeds: "No",
            players: formattedPlayers,
            selectedSports: [currentSport],
            isFromKnockout: true
          }
        });
      }
    } catch (error) {
      console.error('Error saving knockout qualifiers:', error);
      // Fallback: navigate with players directly
      const formattedPlayers = qualifyingTeams.map((team) => ({
        name: team.name
      }));
      
      navigate('/single-elimination', {
        state: {
          tournamentName,
          sport: currentSport,
          fixtureType: "Single Elimination",
          numberOfPlayers: formattedPlayers.length.toString(),
          seeds: "No",
          players: formattedPlayers,
          selectedSports: [currentSport],
          isFromKnockout: true
        }
      });
    }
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
            {groups.length === 0 ? (
              <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-8 mb-12 text-center">
                <h3 className="text-xl font-semibold text-yellow-300 mb-3">No Groups Available</h3>
                <p className="text-yellow-200 mb-4">
                  No group stage data could be loaded. This might be because:
                </p>
                <ul className="text-yellow-200 text-left max-w-md mx-auto">
                  <li>• No players have been uploaded to this tournament</li>
                  <li>• The tournament ID is missing</li>
                  <li>• There was an error connecting to the database</li>
                </ul>
                <p className="text-yellow-200 mt-4">
                  Please go back and ensure players are properly uploaded before proceeding.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {groups.map((group) => (
                  <GroupCard 
                    key={group.name}
                    groupName={group.name}
                    teams={group.teams}
                    qualifiersPerGroup={groupConfig?.qualifiersPerGroup || 2}
                  />
                ))}
              </div>
            )}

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
              {tournamentId && hasGeneratedDraw && (
                <AnimatedButton
                  color="purple"
                  onClick={handleKnockoutMatches}
                >
                  🏆 KNOCKOUT MATCHES
                </AnimatedButton>
              )}
              
              {/* Show different buttons based on tournament and draw state */}
              {!tournamentId ? (
                // No tournament yet - save groups first
                <AnimatedButton
                  color="green"
                  onClick={handleSaveGroups}
                >
                  SAVE GROUPS
                </AnimatedButton>
              ) : !hasGeneratedDraw ? (
                // Tournament exists but no draw generated yet
                <AnimatedButton
                  color="green"
                  onClick={handleGenerateDraw}
                >
                  GENERATE DRAW
                </AnimatedButton>
              ) : (
                // Draw already generated - view matches
                <AnimatedButton
                  color="green"
                  onClick={handleGenerateDraw}
                >
                  VIEW MATCHES
                </AnimatedButton>
              )}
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