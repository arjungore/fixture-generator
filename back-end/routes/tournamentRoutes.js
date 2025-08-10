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

module.exports = router;