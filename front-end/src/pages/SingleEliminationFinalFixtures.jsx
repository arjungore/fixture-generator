import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Trophy, ArrowLeft, Shield } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';

const MatchCard = ({ match, onUpdateResult }) => {
  const [selectedWinner, setSelectedWinner] = useState(match.winner || null);

  const handleWinnerSelect = (winner) => {
    setSelectedWinner(winner);
    onUpdateResult(match.id, winner);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Match Header */}
      <div className="bg-gray-800 p-4 flex justify-between items-center">
        <div className="text-white">
          <h3 className="font-semibold">Match #{match.id}</h3>
          <div className="text-sm text-gray-300 flex items-center gap-2">
            <Calendar size={14} />
            <span>{new Date(match.date).toLocaleDateString()}</span>
            <Clock size={14} className="ml-2" />
            <span>{match.time}</span>
          </div>
        </div>
        <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm">
          {match.round}
        </div>
      </div>

      {/* Teams Section */}
      <div className="p-6 space-y-4">
        {/* Team 1 */}
        <div 
          className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all ${
            selectedWinner === match.team1 
              ? 'bg-green-100 border-2 border-green-500' 
              : 'bg-gray-50 hover:bg-gray-100'
          }`}
          onClick={() => handleWinnerSelect(match.team1)}
        >
          <div className="flex items-center gap-3">
            <Shield size={24} className="text-blue-500" />
            <span className="font-semibold">{match.team1}</span>
          </div>
          {selectedWinner === match.team1 && (
            <Trophy size={20} className="text-green-500" />
          )}
        </div>

        {/* VS Divider */}
        <div className="flex items-center justify-center gap-4">
          <div className="h-px bg-gray-200 flex-1"></div>
          <span className="text-gray-500 font-semibold">VS</span>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>

        {/* Team 2 */}
        <div 
          className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all ${
            selectedWinner === match.team2 
              ? 'bg-green-100 border-2 border-green-500' 
              : 'bg-gray-50 hover:bg-gray-100'
          }`}
          onClick={() => handleWinnerSelect(match.team2)}
        >
          <div className="flex items-center gap-3">
            <Shield size={24} className="text-red-500" />
            <span className="font-semibold">{match.team2}</span>
          </div>
          {selectedWinner === match.team2 && (
            <Trophy size={20} className="text-green-500" />
          )}
        </div>

        {/* Draw Option */}
        <div 
          className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all ${
            selectedWinner === 'draw' 
              ? 'bg-yellow-100 border-2 border-yellow-500' 
              : 'bg-gray-50 hover:bg-gray-100'
          }`}
          onClick={() => handleWinnerSelect('draw')}
        >
          <span className="font-semibold text-gray-600">Match Draw</span>
          {selectedWinner === 'draw' && (
            <div className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm">
              Draw
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SingleEliminationFinalFixtures = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Get tournament data from navigation state
  const {
    tournamentName = "Tournament",
    currentSport = "Sport",
    matches = []
  } = location.state || {};

  // State for matches with their results
  const [matchResults, setMatchResults] = useState(
    matches.map(match => ({
      ...match,
      winner: null
    }))
  );

  const handleUpdateResult = (matchId, winner) => {
    setMatchResults(prev => 
      prev.map(match => 
        match.id === matchId 
          ? { ...match, winner } 
          : match
      )
    );
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      {/* Back Arrow */}
      <div className="absolute top-20 left-4 z-20">
        <BackArrow onClick={() => navigate('/single-elimination')} />
      </div>
      
      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          {/* Removed Back to Tournament button */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {tournamentName}
            </h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>{currentSport}</span>
              <span>•</span>
              <span>Single Elimination</span>
            </div>
          </div>
        </div>

        {/* Matches Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matchResults.map(match => (
            <MatchCard
              key={match.id}
              match={match}
              onUpdateResult={handleUpdateResult}
            />
          ))}
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={() => {
              // Here you can save the results to your backend
              console.log('Match results:', matchResults);
              // Navigate to next stage or show summary
              navigate('/tournament-summary', { 
                state: { 
                  tournamentName,
                  currentSport,
                  matchResults 
                } 
              });
            }}
            className="bg-green-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors"
          >
            Save Results
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SingleEliminationFinalFixtures; 