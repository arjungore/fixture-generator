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
});

// Update the updatedAt field before saving
tournamentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Tournament', tournamentSchema);