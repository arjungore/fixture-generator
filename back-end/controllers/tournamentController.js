const { Tournament, SingleEliminationResult } = require('../models/TournamentModels');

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
    // Add validation logic here
    if (!req.body.name) {
      return res.status(400).json({ error: 'Tournament name is required' });
    }

    // Merge seedingConfiguration with defaults
    const defaultSeedingConfig = {
      useSeeds: false,
      useSpecialSeeding: false,
      seedingCompleted: false
    };
    const seedingConfiguration = { ...defaultSeedingConfig, ...(req.body.seedingConfiguration || {}) };

    // Create tournament with all the data from the creation flow
    const tournamentData = {
      name: req.body.name,
      image: req.body.image || 'https://5.imimg.com/data5/ANDROID/Default/2024/7/438077093/TS/WM/ZX/163043379/product-jpeg.jpg',
      selectedSports: req.body.selectedSports || [],
      fixtureData: req.body.fixtureData || {},
      startDate: req.body.startDate || new Date(),
      endDate: req.body.endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      location: req.body.location || 'TBD',
      totalParticipants: req.body.totalParticipants || 0,
      players: req.body.players || [],
      seedingConfiguration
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

const saveSingleEliminationResults = async (req, res) => {
  try {
    const { tournamentId, results } = req.body;
    if (!tournamentId) {
      return res.status(400).json({ error: 'tournamentId is required' });
    }
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ error: 'Tournament not found' });
    }
    tournament.singleEliminationResults.push({ results });
    await tournament.save();
    res.status(200).json({ message: 'Results saved', tournament });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getSingleEliminationResults = async (req, res) => {
  try {
    const results = await SingleEliminationResult.find();
    res.json(results);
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
  saveSingleEliminationResults,
  getSingleEliminationResults
}; 