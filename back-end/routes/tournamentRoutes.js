const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/tournamentController');

// Get all tournaments
router.get('/', getAllTournaments);

// Create a new tournament
router.post('/', createTournament);

// Get a single tournament by ID
router.get('/:id', getTournamentById);

// Update a tournament by ID
router.put('/:id', updateTournament);

// Delete a tournament by ID
router.delete('/:id', deleteTournament);

// Player management routes
// Upload players to tournament
router.post('/:tournamentId/players', uploadPlayers);

// Get tournament players
router.get('/:tournamentId/players', getTournamentPlayers);

// Update seeding configuration
router.put('/:tournamentId/seeding', updateSeeding);

router.post('/single-elimination/results', saveSingleEliminationResults);
router.get('/single-elimination/results', getSingleEliminationResults);

module.exports = router;