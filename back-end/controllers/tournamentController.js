const { Tournament } = require('../models/TournamentModels');

// Get all tournaments
const getAllTournaments = async (req, res) => {
  try {
    const tournaments = await Tournament.find({}, 'name totalParticipants startDate endDate location image status selectedSports')
      .sort({ startDate: -1 }); // Sort by newest first
    res.json(tournaments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new tournament
const createTournament = async (req, res) => {
  try {
    if (!req.body.name) {
      return res.status(400).json({ error: 'Tournament name is required' });
    }
    const tournamentData = {
      name: req.body.name,
      image: req.body.image,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      location: req.body.location,
      numberOfParticipants: req.body.numberOfParticipants,
      sportsSelected: req.body.sportsSelected || []
    };
    const tournament = new Tournament(tournamentData);
    await tournament.save();
    res.status(201).json(tournament);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Upload players to tournament
const uploadPlayers = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { players } = req.body;

    if (!players || !Array.isArray(players)) {
      return res.status(400).json({ error: 'Players array is required' });
    }

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    // Format players with original index
    const formattedPlayers = players.map((player, index) => ({
      name: player.name || player,
      originalIndex: index,
      seed: null,
      specialSeed: false,
      specialSeedRound: null,
      isBye: false
    }));

    tournament.players = formattedPlayers;
    tournament.totalParticipants = formattedPlayers.length;
    await tournament.save();

    res.json({
      message: 'Players uploaded successfully',
      tournament,
      playersCount: formattedPlayers.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update seeding configuration
const updateSeeding = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { players, seedingConfiguration } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    // Update players with seeding information
    if (players && Array.isArray(players)) {
      tournament.players = players.map(player => ({
        ...player,
        seed: player.seed || null,
        specialSeed: player.specialSeed || false,
        specialSeedRound: player.specialSeedRound || null,
        isBye: player.isBye || false
      }));
    }

    // Update seeding configuration
    if (seedingConfiguration) {
      tournament.seedingConfiguration = {
        ...tournament.seedingConfiguration,
        ...seedingConfiguration,
        seedingCompleted: true
      };
    }

    await tournament.save();

    res.json({
      message: 'Seeding updated successfully',
      tournament
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get tournament players
const getTournamentPlayers = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    
    const tournament = await Tournament.findById(tournamentId, 'players seedingConfiguration');
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    res.json({
      players: tournament.players,
      seedingConfiguration: tournament.seedingConfiguration
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get a single tournament by ID
const getTournamentById = async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    res.json(tournament);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update a tournament by ID
const updateTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    res.json(tournament);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete a tournament by ID
const deleteTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findByIdAndDelete(req.params.id);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    res.json({ message: 'Tournament deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Save groups configuration only (without matches)
const saveGroupsOnly = async (req, res) => {
  console.log('🟡 saveGroupsOnly endpoint called');
  console.log('🟡 Tournament ID:', req.params.tournamentId);
  console.log('🟡 Request body:', req.body);
  
  try {
    const { tournamentId } = req.params;
    const { config, groups } = req.body;

    console.log('Saving groups only for tournament:', tournamentId);
    console.log('Groups data:', groups);

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    // Initialize group stage data with groups but no matches
    const groupStageData = {
      config,
      groups,
      matches: [] // Empty matches array - will be populated when draw is generated
    };

    // Save to the first sport selected (or create the structure)
    if (tournament.sportsSelected && tournament.sportsSelected.length > 0) {
      tournament.sportsSelected[0].groupStage = groupStageData;
    } else {
      return res.status(400).json({ error: 'No sports selected for this tournament' });
    }

    await tournament.save();
    res.json({ message: 'Groups saved successfully', groupStage: groupStageData });
  } catch (err) {
    console.error('Error saving groups:', err);
    res.status(500).json({ error: err.message });
  }
};

// Create group stage configuration and initial matches
const createGroupStage = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { config, groups, matches } = req.body;

    console.log('Creating group stage for tournament:', tournamentId);
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    console.log('Tournament found:', tournament.name);
    console.log('Groups received:', groups);
    console.log('Matches received:', matches);

    // Initialize group stage data
    const groupStageData = {
      config,
      groups: groups.map(group => ({
        name: group.name,
        standings: group.standings || []
      })),
      matches: matches.map(match => ({
        id: match.id.toString(),
        group: match.group,
        team1: match.team1,
        team2: match.team2,
        result: 'TBD',
        date: match.date,
        time: match.time
      }))
    };

    console.log('Processed group stage data:', JSON.stringify(groupStageData, null, 2));

    // Find the sport and update group stage data
    if (tournament.sportsSelected && tournament.sportsSelected.length > 0) {
      tournament.sportsSelected[0].groupStage = groupStageData;
    } else {
      return res.status(400).json({ error: 'No sports selected for this tournament' });
    }

    await tournament.save();
    res.json({ message: 'Group stage created successfully', groupStage: groupStageData });
  } catch (err) {
    console.error('Error creating group stage:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update match result and recalculate standings
const updateMatchResult = async (req, res) => {
  try {
    console.log('🟡 BACKEND: updateMatchResult called');
    console.log('🟡 BACKEND: req.params:', req.params);
    console.log('🟡 BACKEND: req.body:', req.body);
    
    const { tournamentId, matchId } = req.params;
    const { result } = req.body;

    console.log('🟡 BACKEND: tournamentId:', tournamentId, 'matchId:', matchId, 'result:', result);

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      console.log('🟡 BACKEND: Tournament not found');
      return res.status(404).json({ error: 'Tournament not found' });
    }

    console.log('🟡 BACKEND: Tournament found:', tournament.name);
    console.log('🟡 BACKEND: sportsSelected:', tournament.sportsSelected?.length);

    const sport = tournament.sportsSelected[0];
    if (!sport || !sport.groupStage) {
      console.log('🟡 BACKEND: Group stage not found');
      return res.status(404).json({ error: 'Group stage not found' });
    }

    console.log('🟡 BACKEND: Group stage found, matches count:', sport.groupStage.matches?.length);

    // Find and update the match
    const match = sport.groupStage.matches.find(m => m.id == matchId); // Use == to allow string/number comparison
    if (!match) {
      console.log('🟡 BACKEND: Match not found, available matches:', sport.groupStage.matches.map(m => m.id));
      return res.status(404).json({ error: 'Match not found' });
    }

    console.log('🟡 BACKEND: Match found:', match);

    const oldResult = match.result;
    match.result = result;

    console.log('🟡 BACKEND: Updated match result from', oldResult, 'to', result);

    // Recalculate standings
    const group = sport.groupStage.groups.find(g => g.name === match.group);
    if (group) {
      console.log('🟡 BACKEND: Group found for standings update:', group.name);
      // Remove old result effects
      if (oldResult !== 'TBD') {
        updateStandingsForResult(group.standings, match.team1, match.team2, oldResult, sport.groupStage.config.pointSystem, true);
      }
      
      // Apply new result
      updateStandingsForResult(group.standings, match.team1, match.team2, result, sport.groupStage.config.pointSystem, false);
      
      // Sort standings by points (descending), then by name
      group.standings.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        return a.playerName.localeCompare(b.playerName);
      });

      console.log('🟡 BACKEND: Updated standings:', group.standings);
    }

    await tournament.save();
    console.log('🟡 BACKEND: Tournament saved successfully');
    
    res.json({ 
      message: 'Match result updated successfully', 
      match,
      standings: group ? group.standings : null
    });
  } catch (err) {
    console.error('🟡 BACKEND: Error in updateMatchResult:', err);
    res.status(500).json({ error: err.message });
  }
};

// Helper function to update standings
const updateStandingsForResult = (standings, team1, team2, result, pointSystem, isRemoval) => {
  const team1Standing = standings.find(s => s.playerName === team1);
  const team2Standing = standings.find(s => s.playerName === team2);
  
  if (!team1Standing || !team2Standing) return;
  
  const multiplier = isRemoval ? -1 : 1;
  
  if (result === team1) {
    // Team 1 wins
    team1Standing.wins += multiplier;
    team1Standing.points += pointSystem.win * multiplier;
    team2Standing.losses += multiplier;
    team2Standing.points += pointSystem.loss * multiplier;
  } else if (result === team2) {
    // Team 2 wins
    team2Standing.wins += multiplier;
    team2Standing.points += pointSystem.win * multiplier;
    team1Standing.losses += multiplier;
    team1Standing.points += pointSystem.loss * multiplier;
  } else if (result === 'draw') {
    // Draw
    team1Standing.draws += multiplier;
    team1Standing.points += pointSystem.draw * multiplier;
    team2Standing.draws += multiplier;
    team2Standing.points += pointSystem.draw * multiplier;
  }
};

// Get group stage data
const getGroupStageData = async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    const sport = tournament.sportsSelected[0];
    if (!sport || !sport.groupStage) {
      return res.status(404).json({ error: 'Group stage not found' });
    }

    res.json(sport.groupStage);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Save knockout qualifiers
const saveKnockoutQualifiers = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { qualifiers } = req.body;

    if (!qualifiers || !Array.isArray(qualifiers)) {
      return res.status(400).json({ error: 'Qualifiers array is required' });
    }

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    // Save just the names of qualifying players for simple retrieval
    const qualifierNames = qualifiers.map(q => ({ name: q.name }));
    
    tournament.knockoutQualifiers = qualifierNames;
    await tournament.save();

    res.json({ 
      message: 'Knockout qualifiers saved successfully',
      qualifiers: qualifierNames
    });
  } catch (err) {
    console.error('Error saving knockout qualifiers:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get knockout qualifiers
const getKnockoutQualifiers = async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    res.json({ 
      qualifiers: tournament.knockoutQualifiers || []
    });
  } catch (err) {
    console.error('Error getting knockout qualifiers:', err);
    res.status(500).json({ error: err.message });
  }
};

// Generate round robin matches
const generateRoundRobinMatches = (players) => {
  const matches = [];
  let matchId = 1;
  
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      matches.push({
        id: matchId++,
        team1: players[i].name,
        team2: players[j].name,
        date: new Date().toISOString().split('T')[0],
        time: '14:00',
        result: 'TBD',
        team1Score: 0,
        team2Score: 0
      });
    }
  }
  
  return matches;
};

// Create round robin tournament
const createRoundRobin = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { players, tournamentName, sport } = req.body;

    console.log('Creating round robin for tournament:', tournamentId);
    console.log('Request body:', req.body);
    console.log('Players received:', players);

    if (!players || !Array.isArray(players) || players.length < 2) {
      console.error('Invalid players data:', players);
      return res.status(400).json({ error: 'At least 2 players are required for round robin' });
    }

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      console.error('Tournament not found:', tournamentId);
      return res.status(404).json({ error: 'Tournament not found' });
    }

    console.log('Found tournament:', tournament.name);

    // Generate all round robin matches
    const matches = generateRoundRobinMatches(players);
    console.log('Generated matches:', matches.length);
    
    // Initialize team standings
    const standings = players.map(player => ({
      name: player.name,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0
    }));

    // Save round robin data to tournament
    tournament.roundRobin = {
      matches,
      standings,
      tournamentName: tournamentName || tournament.name,
      sport: sport || tournament.sport || 'Football',
      createdAt: new Date()
    };

    await tournament.save();
    console.log('Round robin saved successfully');

    res.json({
      message: 'Round robin tournament created successfully',
      matches,
      standings
    });
  } catch (err) {
    console.error('Error creating round robin:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get round robin data
const getRoundRobin = async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    if (!tournament.roundRobin) {
      return res.status(404).json({ error: 'No round robin data found for this tournament' });
    }

    res.json(tournament.roundRobin);
  } catch (err) {
    console.error('Error getting round robin data:', err);
    res.status(500).json({ error: err.message });
  }
};

// Update round robin match result
const updateRoundRobinMatch = async (req, res) => {
  try {
    const { tournamentId, matchId } = req.params;
    const { team1Score, team2Score, result } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    if (!tournament.roundRobin) {
      return res.status(404).json({ error: 'No round robin data found' });
    }

    // Find and update the match
    const match = tournament.roundRobin.matches.find(m => m.id.toString() === matchId);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }

    // Update match details
    match.team1Score = parseInt(team1Score) || 0;
    match.team2Score = parseInt(team2Score) || 0;
    match.result = result || (match.team1Score > match.team2Score ? match.team1 : 
                              match.team1Score < match.team2Score ? match.team2 : 'Draw');

    // Update standings
    const standings = tournament.roundRobin.standings;
    const team1Stats = standings.find(s => s.name === match.team1);
    const team2Stats = standings.find(s => s.name === match.team2);

    if (team1Stats && team2Stats) {
      // Reset previous stats for this match if it was already played
      const wasPlayed = match.team1Score !== 0 || match.team2Score !== 0;
      
      if (!wasPlayed) {
        team1Stats.played += 1;
        team2Stats.played += 1;
      }

      // Update goals
      team1Stats.goalsFor += match.team1Score;
      team1Stats.goalsAgainst += match.team2Score;
      team2Stats.goalsFor += match.team2Score;
      team2Stats.goalsAgainst += match.team1Score;

      // Update wins/draws/losses and points
      if (match.team1Score > match.team2Score) {
        team1Stats.wins += 1;
        team1Stats.points += 3;
        team2Stats.losses += 1;
      } else if (match.team1Score < match.team2Score) {
        team2Stats.wins += 1;
        team2Stats.points += 3;
        team1Stats.losses += 1;
      } else {
        team1Stats.draws += 1;
        team1Stats.points += 1;
        team2Stats.draws += 1;
        team2Stats.points += 1;
      }

      // Update goal difference
      team1Stats.goalDifference = team1Stats.goalsFor - team1Stats.goalsAgainst;
      team2Stats.goalDifference = team2Stats.goalsFor - team2Stats.goalsAgainst;
    }

    await tournament.save();

    res.json({
      message: 'Match result updated successfully',
      match,
      standings: tournament.roundRobin.standings
    });
  } catch (err) {
    console.error('Error updating round robin match:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllTournaments,
  createTournament,
  getTournamentById,
  updateTournament,
  deleteTournament,
  uploadPlayers,
  updateSeeding,
  getTournamentPlayers,
  saveGroupsOnly,
  createGroupStage,
  updateMatchResult,
  getGroupStageData,
  saveKnockoutQualifiers,
  getKnockoutQualifiers,
  createRoundRobin,
  getRoundRobin,
  updateRoundRobinMatch
}; 