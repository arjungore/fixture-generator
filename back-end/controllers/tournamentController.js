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

// Upload tournament image
const uploadTournamentImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }
    // Convert image to base64
    const fs = require('fs');
    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = `data:${req.file.mimetype};base64,${imageBuffer.toString('base64')}`;
    // Clean up the temporary file
    fs.unlinkSync(req.file.path);
    res.json({ 
      message: 'Image uploaded successfully',
      imageUrl: base64Image,
      filename: req.file.filename
    });
  } catch (err) {
    console.error('Upload error:', err);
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
  uploadTournamentImage
}; 