const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, default: 'https://png.pngtree.com/png-clipart/20250213/original/pngtree-elegant-gold-trophy-cup-award-championship-victory-symbol-sports-competition-prize-png-image_20427957.png' },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, default: function() { const date = new Date(); date.setDate(date.getDate() + 7); return date; } },
  location: { type: String, default: 'TBD' },
  numberOfParticipants: { type: Number, default: 0 },
  knockoutQualifiers: [{ name: String }], // For storing group stage qualifiers
  sportsSelected: [
    {
      sportName: { type: String, required: true },
      fixtureType: { type: String, required: true },
      players: [{ type: String }],
      seedingConfiguration: {
        useSeeds: { type: Boolean, default: false },
        useSpecialSeeding: { type: Boolean, default: false },
        seed: [{ type: String }],
        specialSeed: [
          {
            playerName: String,
            position: String,
            rank: Number
          }
        ]
      },
      matches: { type: Array, default: [] },
      results: { type: Array, default: [] },
      groupStage: {
        config: {
          numberOfGroups: { type: Number, default: 2 },
          playersPerGroup: { type: Number, default: 4 },
          qualifiersPerGroup: { type: Number, default: 2 },
          pointSystem: {
            win: { type: Number, default: 3 },
            draw: { type: Number, default: 1 },
            loss: { type: Number, default: 0 }
          }
        },
        groups: [{
          name: String,
          players: [String],
          standings: [{
            playerName: String,
            wins: { type: Number, default: 0 },
            draws: { type: Number, default: 0 },
            losses: { type: Number, default: 0 },
            points: { type: Number, default: 0 }
          }]
        }],
        matches: [{
          id: String,
          group: String,
          team1: String,
          team2: String,
          result: { type: String, default: 'TBD' },
          date: Date,
          time: String
        }]
      }
    }
  ],
  roundRobin: {
    matches: [{
      id: Number,
      team1: String,
      team2: String,
      date: String,
      time: String,
      result: { type: String, default: 'TBD' },
      team1Score: { type: Number, default: 0 },
      team2Score: { type: Number, default: 0 }
    }],
    standings: [{
      name: String,
      played: { type: Number, default: 0 },
      wins: { type: Number, default: 0 },
      draws: { type: Number, default: 0 },
      losses: { type: Number, default: 0 },
      goalsFor: { type: Number, default: 0 },
      goalsAgainst: { type: Number, default: 0 },
      goalDifference: { type: Number, default: 0 },
      points: { type: Number, default: 0 }
    }],
    tournamentName: String,
    sport: String,
    createdAt: { type: Date, default: Date.now }
  }
});

// Update the updatedAt field before saving
tournamentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = {
  Tournament: mongoose.model('Tournament', tournamentSchema),
};