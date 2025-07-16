import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Calendar, Clock, Trophy, ArrowLeft, Shield } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';

const MatchCard = ({ match, onUpdateResult }) => {
  const [selectedWinner, setSelectedWinner] = useState(match.winner);
  const [isEditing, setIsEditing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!match.winner && (match.team1 === 'BYE' || match.team2 === 'BYE')) {
      const winner = match.team1 === 'BYE' ? match.team2 : match.team1;
      handleConfirmResult(winner);
    }
  }, [match]);

  const handleWinnerSelect = (winner) => {
    setSelectedWinner(winner);
    setShowConfirm(true);
  };

  const handleConfirmResult = (winner) => {
    onUpdateResult(match.id, winner);
    setSelectedWinner(winner);
    setShowConfirm(false);
    setIsEditing(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setSelectedWinner(match.winner);
    setShowConfirm(false);
  };

  // If match has a BYE, render a simplified version
  if (match.team1 === 'BYE' || match.team2 === 'BYE') {
    const winner = match.team1 === 'BYE' ? match.team2 : match.team1;
    return (
      <div className="bg-black/40 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2 text-white">{match.round}</h3>
          <p className="text-sm text-gray-400">Match {match.id}</p>
        </div>
        <div className="space-y-4">
          <div className={`flex items-center justify-between p-4 rounded-lg ${match.team1 === 'BYE' ? 'bg-gray-800/50' : 'bg-gradient-to-r from-green-500/30 to-emerald-500/30 border border-green-500/50'}`}>
            <span className={`font-semibold ${match.team1 === 'BYE' ? 'text-gray-500' : 'text-white'}`}>{match.team1}</span>
          </div>
          <div className={`flex items-center justify-between p-4 rounded-lg ${match.team2 === 'BYE' ? 'bg-gray-800/50' : 'bg-gradient-to-r from-green-500/30 to-emerald-500/30 border border-green-500/50'}`}>
            <span className={`font-semibold ${match.team2 === 'BYE' ? 'text-gray-500' : 'text-white'}`}>{match.team2}</span>
          </div>
        </div>
        <div className="mt-4 text-center">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full inline-block">
            Winner: {winner}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2 text-white">{match.round}</h3>
        <p className="text-sm text-gray-400">Match {match.id}</p>
      </div>

      {!isEditing && match.winner ? (
        // Display result with edit button
        <div className="space-y-4 relative">
          <button
            onClick={handleEdit}
            className="absolute top-0 right-0 text-gray-400 hover:text-blue-400 p-2 rounded-full hover:bg-blue-500/20 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
              <path d="m15 5 4 4"/>
            </svg>
          </button>
          <div className={`flex items-center justify-between p-4 rounded-lg ${match.winner === match.team1 ? 'bg-gradient-to-r from-green-500/30 to-emerald-500/30 border border-green-500/50' : 'bg-gray-800/50'}`}>
            <span className="font-semibold text-white">{match.team1}</span>
          </div>
          <div className={`flex items-center justify-between p-4 rounded-lg ${match.winner === match.team2 ? 'bg-gradient-to-r from-green-500/30 to-emerald-500/30 border border-green-500/50' : 'bg-gray-800/50'}`}>
            <span className="font-semibold text-white">{match.team2}</span>
          </div>
          <div className="mt-4 text-center">
            <div className={`px-4 py-2 rounded-full inline-block ${
              match.winner === 'draw' 
                ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white'
                : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
            }`}>
              {match.winner === 'draw' ? 'Match Draw' : `Winner: ${match.winner}`}
            </div>
          </div>
        </div>
      ) : (
        // Selection interface
        <div className="space-y-4">
          <div 
            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all ${
              selectedWinner === match.team1 
                ? 'bg-gradient-to-r from-green-500/30 to-emerald-500/30 border border-green-500/50' 
                : 'bg-gray-800/50 hover:bg-gray-700/50'
            }`}
            onClick={() => handleWinnerSelect(match.team1)}
          >
            <span className="font-semibold text-white">{match.team1}</span>
            {selectedWinner === match.team1 && (
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full text-sm">
                Winner
              </div>
            )}
          </div>

          <div 
            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all ${
              selectedWinner === match.team2 
                ? 'bg-gradient-to-r from-green-500/30 to-emerald-500/30 border border-green-500/50' 
                : 'bg-gray-800/50 hover:bg-gray-700/50'
            }`}
            onClick={() => handleWinnerSelect(match.team2)}
          >
            <span className="font-semibold text-white">{match.team2}</span>
            {selectedWinner === match.team2 && (
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full text-sm">
                Winner
              </div>
            )}
          </div>

          {/* Draw Option with new design */}
          <div 
            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all border ${
              selectedWinner === 'draw' 
                ? 'bg-gradient-to-r from-yellow-500/30 to-orange-500/30 border-yellow-500/50' 
                : 'border-gray-600 hover:border-yellow-500/30 hover:bg-yellow-500/10'
            }`}
            onClick={() => handleWinnerSelect('draw')}
          >
            <div className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={selectedWinner === 'draw' ? 'text-yellow-400' : 'text-gray-400'}>
                <circle cx="12" cy="12" r="10"/>
                <path d="M8 12h8"/>
              </svg>
              <span className={`font-semibold ${selectedWinner === 'draw' ? 'text-yellow-400' : 'text-gray-300'}`}>
                Match Draw
              </span>
            </div>
            {selectedWinner === 'draw' && (
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-3 py-1 rounded-full text-sm">
                Draw
              </div>
            )}
          </div>

          {showConfirm && (
            <div className="mt-4 grid grid-cols-2 gap-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfirmResult(selectedWinner)}
                className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-emerald-600 transition-colors"
              >
                Confirm
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const SingleEliminationFinalFixtures = () => {
  const location = useLocation();
  const params = useParams();
  const navigate = useNavigate();
  const [tournamentId, setTournamentId] = useState(location.state?.tournamentId || params.tournamentId || localStorage.getItem('tournamentId') || null);

  // Helper to always get the latest tournamentId from state or localStorage
  const getTournamentId = () => tournamentId || localStorage.getItem('tournamentId');

  useEffect(() => {
    if (tournamentId) {
      localStorage.setItem('tournamentId', tournamentId);
    }
  }, [tournamentId]);

  const {
    tournamentName = "Tournament",
    currentSport = "Sport",
    matches = [],
    tournamentId: stateTournamentId
  } = location.state || {};

  // Use stateTournamentId if available, otherwise fallback to tournamentId from useState
  useEffect(() => {
    if (stateTournamentId && stateTournamentId !== tournamentId) {
      setTournamentId(stateTournamentId);
    }
  }, [stateTournamentId]);

  const [matchResults, setMatchResults] = useState(
    matches.map(match => ({
      ...match,
      winner: null
    }))
  );

  // Helper to update all references to 'Winner of Match X' with the actual winner
  const propagateWinner = (updatedResults, matchId, winner) => {
    const winnerRef = `Winner of Match ${matchId}`;
    return updatedResults.map(match => {
      let changed = false;
      let newTeam1 = match.team1;
      let newTeam2 = match.team2;
      if (match.team1 === winnerRef) {
        newTeam1 = winner;
        changed = true;
      }
      if (match.team2 === winnerRef) {
        newTeam2 = winner;
        changed = true;
      }
      if (changed) {
        // If the winner is updated, also clear the winner for this match if it was set
        return { ...match, team1: newTeam1, team2: newTeam2, winner: null };
      }
      return match;
    });
  };

  const handleUpdateResult = (matchId, winner) => {
    setMatchResults(prev => {
      // Update the winner for the match
      const updated = prev.map(match =>
        match.id === matchId
          ? { ...match, winner }
          : match
      );
      // Propagate the winner to all subsequent matches
      return propagateWinner(updated, matchId, winner);
    });
  };

  return (
    <div className="min-h-screen relative">
      {/* Background with overlay */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      
      <div className="relative z-10">
        <Navbar />
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/single-elimination')} />
        </div>
        
        <main className="container mx-auto px-4 py-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="bg-black/40 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/10">
              <h1 className="text-3xl font-bold text-white mb-2">
                {tournamentName}
              </h1>
              <div className="flex items-center gap-4 text-gray-300">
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
              onClick={async () => {
                try {
                  const idToUse = getTournamentId();
                  console.log('Saving results:', { tournamentId: idToUse, matchResults });
                  await import('../utils/api').then(({ tournamentAPI }) => tournamentAPI.saveSingleEliminationResults(idToUse, matchResults));
                  alert('Results saved successfully!');
                  navigate('/tournament-summary', { 
                    state: { 
                      tournamentName,
                      currentSport,
                      matchResults,
                      tournamentId: idToUse
                    } 
                  });
                } catch (err) {
                  alert('Failed to save results: ' + err.message);
                }
              }}
              className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              Save Results
            </button>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default SingleEliminationFinalFixtures; 