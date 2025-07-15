const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: 'https://5.imimg.com/data5/ANDROID/Default/2024/7/438077093/TS/WM/ZX/163043379/product-jpeg.jpg'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    default: function() {
      const date = new Date();
      date.setDate(date.getDate() + 7); // Default to 1 week from now
      return date;
    }
  },
  location: {
    type: String,
    default: 'TBD'
  },
  totalParticipants: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Upcoming', 'Ongoing', 'Completed'],
    default: 'Upcoming'
  },
  // Sports and fixture configuration
  selectedSports: [{
    type: String
  }],
  fixtureData: {
    type: Map,
    of: {
      fixtureType: String,
      numberOfTeams: Number,
      matchType: String
    }
  },
  // Players configuration
  players: [{
    name: {
      type: String,
      required: true
    },
    originalIndex: {
      type: Number
    },
    seed: {
      type: Number,
      default: null
    },
    specialSeed: {
      type: Boolean,
      default: false
    },
    specialSeedRound: {
      type: String,
      default: null
    },
    isBye: {
      type: Boolean,
      default: false
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  seedingConfiguration: {
    useSeeds: {
      type: Boolean,
      default: false
    },
    useSpecialSeeding: {
      type: Boolean,
      default: false
    },
    seedingCompleted: {
      type: Boolean,
      default: false
    }
  },
  singleEliminationResults: [
    {
      results: Object,
      createdAt: { type: Date, default: Date.now }
    }
  ],
});

// Update the updatedAt field before saving
tournamentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const singleEliminationResultSchema = new mongoose.Schema({
  results: Object, // Adjust type as needed
  createdAt: { type: Date, default: Date.now }
});

const SingleEliminationResult = mongoose.model('SingleEliminationResult', singleEliminationResultSchema);

module.exports = {
  Tournament: mongoose.model('Tournament', tournamentSchema),
  SingleEliminationResult,
};