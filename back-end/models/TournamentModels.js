const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: String,
  image: String,
  startDate: Date,
  endDate: Date,
  location: String,
  totalParticipants: Number
});

module.exports = mongoose.model('Tournament', tournamentSchema); 