const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: String,
  organizer: String,
  image: String,
  startDate: Date,
  endDate: Date,
  location: String,
  totalSports: Number,
  totalParticipants: Number,
  ageGroup: String,
  status: String,
  prize: String,
  description: String,
  featured: Boolean,
  sportsCategories: [String]
});

module.exports = mongoose.model('Tournament', tournamentSchema);