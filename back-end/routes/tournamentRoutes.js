const express = require('express');
const router = express.Router();
const {
  getAllTournaments,
  createTournament,
  getTournamentById,
  updateTournament,
  deleteTournament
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

module.exports = router;