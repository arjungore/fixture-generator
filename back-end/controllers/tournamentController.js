const { Tournament } = require('../models/TournamentModels');
const fs = require('fs');
const path = require('path');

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

// Upload tournament image
const uploadTournamentImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Read the file and convert to base64
    const imagePath = req.file.path;
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = `data:${req.file.mimetype};base64,${imageBuffer.toString('base64')}`;

    // Clean up the uploaded file
    fs.unlinkSync(imagePath);

    res.json({
      success: true,
      imageData: base64Image
    });
  } catch (err) {
    // Clean up file if there was an error
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupErr) {
        console.error('Error cleaning up file:', cleanupErr);
      }
    }
    res.status(500).json({ error: err.message });
  }
};

// Save groups configuration only (no matches)
const saveGroupsOnly = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { groups } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    tournament.groupStage = { groups };
    await tournament.save();

    res.json({ success: true, groups });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create group stage configuration
const createGroupStage = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { groups, matches } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    tournament.groupStage = { groups, matches };
    await tournament.save();

    res.json({ success: true, groups, matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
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

    res.json(tournament.groupStage || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update match result
const updateMatchResult = async (req, res) => {
  try {
    const { tournamentId, matchId } = req.params;
    const { result } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    if (tournament.groupStage && tournament.groupStage.matches) {
      const matchIndex = tournament.groupStage.matches.findIndex(match => match.id === matchId);
      if (matchIndex !== -1) {
        tournament.groupStage.matches[matchIndex] = { ...tournament.groupStage.matches[matchIndex], ...result };
        await tournament.save();
        res.json({ success: true, match: tournament.groupStage.matches[matchIndex] });
      } else {
        res.status(404).json({ error: 'Match not found' });
      }
    } else {
      res.status(404).json({ error: 'Group stage not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Save knockout qualifiers
const saveKnockoutQualifiers = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { qualifiers } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    tournament.knockoutQualifiers = qualifiers;
    await tournament.save();

    res.json({ success: true, qualifiers });
  } catch (err) {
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

    res.json(tournament.knockoutQualifiers || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create round robin tournament
const createRoundRobin = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { matches } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    tournament.roundRobin = { matches };
    await tournament.save();

    res.json({ success: true, matches });
  } catch (err) {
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

    res.json(tournament.roundRobin || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update round robin match result
const updateRoundRobinMatch = async (req, res) => {
  try {
    const { tournamentId, matchId } = req.params;
    const { result } = req.body;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    if (tournament.roundRobin && tournament.roundRobin.matches) {
      const matchIndex = tournament.roundRobin.matches.findIndex(match => match.id === matchId);
      if (matchIndex !== -1) {
        tournament.roundRobin.matches[matchIndex] = { ...tournament.roundRobin.matches[matchIndex], ...result };
        await tournament.save();
        res.json({ success: true, match: tournament.roundRobin.matches[matchIndex] });
      } else {
        res.status(404).json({ error: 'Match not found' });
      }
    } else {
      res.status(404).json({ error: 'Round robin not found' });
    }
  } catch (err) {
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
  uploadTournamentImage,
  saveGroupsOnly,
  createGroupStage,
  getGroupStageData,
  updateMatchResult,
  saveKnockoutQualifiers,
  getKnockoutQualifiers,
  createRoundRobin,
  getRoundRobin,
  updateRoundRobinMatch
}; 