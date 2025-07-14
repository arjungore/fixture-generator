const Tournament = require('../models/TournamentModels');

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

    // Create tournament with all the data from the creation flow
    const tournamentData = {
      name: req.body.name,
      image: req.body.image || 'https://5.imimg.com/data5/ANDROID/Default/2024/7/438077093/TS/WM/ZX/163043379/product-jpeg.jpg',
      selectedSports: req.body.selectedSports || [],
      fixtureData: req.body.fixtureData || {},
      startDate: req.body.startDate || new Date(),
      endDate: req.body.endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      location: req.body.location || 'TBD',
      totalParticipants: req.body.totalParticipants || 0
    };

    const tournament = new Tournament(tournamentData);
    await tournament.save();
    res.status(201).json(tournament);
  } catch (err) {
    res.status(400).json({ error: err.message });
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

module.exports = {
  getAllTournaments,
  createTournament,
  getTournamentById,
  updateTournament,
  deleteTournament
}; 