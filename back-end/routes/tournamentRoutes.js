const express = require('express');
const multer = require('multer');
const path = require('path');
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
} = require('../controllers/tournamentController');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'))
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, 'tournament-' + uniqueSuffix + path.extname(file.originalname))
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb('Error: Images Only!');
    }
  }
});

// Image upload endpoint
router.post('/upload-image', upload.single('image'), uploadTournamentImage);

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