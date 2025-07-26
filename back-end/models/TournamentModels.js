const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, default: 'https://png.pngtree.com/png-clipart/20250213/original/pngtree-elegant-gold-trophy-cup-award-championship-victory-symbol-sports-competition-prize-png-image_20427957.png' },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, default: function() { const date = new Date(); date.setDate(date.getDate() + 7); return date; } },
  location: { type: String, default: 'TBD' },
  numberOfParticipants: { type: Number, default: 0 },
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
      results: { type: Array, default: [] }
    }
  ]
});

// Update the updatedAt field before saving
tournamentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = {
  Tournament: mongoose.model('Tournament', tournamentSchema),
};