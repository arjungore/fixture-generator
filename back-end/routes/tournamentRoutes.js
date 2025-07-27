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
  saveGroupsOnly,
  createGroupStage,
  updateMatchResult,
  getGroupStageData,
  saveKnockoutQualifiers,
  getKnockoutQualifiers,
  createRoundRobin,
  getRoundRobin,
  updateRoundRobinMatch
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

// Group stage routes
// Save groups configuration only (no matches)
router.post('/:tournamentId/groups', saveGroupsOnly);

// Create group stage configuration
router.post('/:tournamentId/group-stage', createGroupStage);

// Get group stage data
router.get('/:tournamentId/group-stage', getGroupStageData);

// Update match result
router.put('/:tournamentId/group-stage/matches/:matchId', updateMatchResult);

// Knockout stage routes
// Save knockout qualifiers
router.post('/:tournamentId/knockout-qualifiers', saveKnockoutQualifiers);

// Get knockout qualifiers
router.get('/:tournamentId/knockout-qualifiers', getKnockoutQualifiers);

// Round Robin routes
// Create round robin tournament
router.post('/:tournamentId/round-robin', createRoundRobin);

// Get round robin data
router.get('/:tournamentId/round-robin', getRoundRobin);

// Update round robin match result
router.put('/:tournamentId/round-robin/matches/:matchId', updateRoundRobinMatch);

module.exports = router;