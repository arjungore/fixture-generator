import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Trophy } from 'lucide-react';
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
    onUpdateResult(match.matchNumber, winner);
    setSelectedWinner(winner);
    setShowConfirm(false);
    setIsEditing(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setSelectedWinner(match.winner);
    setShowConfirm(false);
  };

  // Glassmorphism card style
  const cardClass =
    'bg-black/40 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-white/10 hover:border-white/20 transition-all duration-300 relative';
  const headerClass = 'text-2xl font-bold mb-2 text-white';
  const subHeaderClass = 'text-md text-gray-400 mb-4';
  const winnerClass =
    'bg-green-600/90 text-white px-6 py-2 rounded-full text-lg font-semibold mt-6 mx-auto block shadow-lg';
  const buttonClass =
    'px-8 py-3 rounded-xl font-bold text-lg transition-all duration-200';

  if (match.team1 === 'BYE' || match.team2 === 'BYE') {
    const winner = match.team1 === 'BYE' ? match.team2 : match.team1;
    return (
      <div className={cardClass}>
        {/* Always show edit button */}
        <button
          onClick={handleEdit}
          className="absolute top-4 right-4 text-gray-400 hover:text-blue-400 p-2 rounded-full hover:bg-blue-500/20 transition-all z-20"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}
          aria-label="Edit Result"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
            <path d="m15 5 4 4"/>
          </svg>
        </button>
        <div className={headerClass}>{match.label || match.round}</div>
        <div className={subHeaderClass}>Match {match.matchNumber}</div>
        <div className="space-y-4">
          <div className={`flex items-center justify-between p-4 rounded-lg ${match.team1 === 'BYE' ? 'bg-gray-800/50' : 'bg-green-700/30 border border-green-500/50'}`}> 
            <span className={`font-semibold ${match.team1 === 'BYE' ? 'text-gray-500' : 'text-white'}`}>{match.team1}</span>
          </div>
          <div className={`flex items-center justify-between p-4 rounded-lg ${match.team2 === 'BYE' ? 'bg-gray-800/50' : 'bg-green-700/30 border border-green-500/50'}`}> 
            <span className={`font-semibold ${match.team2 === 'BYE' ? 'text-gray-500' : 'text-white'}`}>{match.team2}</span>
          </div>
        </div>
        <div className={winnerClass}>Winner: {winner}</div>
      </div>
    );
  }

  return (
    <div className={cardClass}>
      {/* Always show edit button */}
      <button
        onClick={handleEdit}
        className="absolute top-4 right-4 text-gray-400 hover:text-blue-400 p-2 rounded-full hover:bg-blue-500/20 transition-all z-20"
        style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}
        aria-label="Edit Result"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
          <path d="m15 5 4 4"/>
        </svg>
      </button>
      <div className={headerClass}>{match.label || match.round}</div>
      <div className={subHeaderClass}>Match {match.matchNumber}</div>
      {!isEditing && match.winner ? (
        <>
          <div className="space-y-4">
            <div className={`flex items-center justify-between p-4 rounded-lg ${match.winner === match.team1 ? 'bg-green-700/70 border border-green-500/50' : 'bg-gray-800/50'}`}> 
              <span className="font-semibold text-white">{match.team1}</span>
              {match.winner === match.team1 && <span className="bg-green-600 text-white px-4 py-1 rounded-full ml-4">Winner</span>}
            </div>
            <div className={`flex items-center justify-between p-4 rounded-lg ${match.winner === match.team2 ? 'bg-green-700/70 border border-green-500/50' : 'bg-gray-800/50'}`}> 
              <span className="font-semibold text-white">{match.team2}</span>
              {match.winner === match.team2 && <span className="bg-green-600 text-white px-4 py-1 rounded-full ml-4">Winner</span>}
            </div>
            <div className={winnerClass}>{match.winner === 'draw' ? 'Match Draw' : `Winner: ${match.winner}`}</div>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div
            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all ${
              selectedWinner === match.team1
                ? 'bg-green-700/70 border border-green-500/50'
                : 'bg-gray-800/50 hover:bg-gray-700/50'
            }`}
            onClick={() => handleWinnerSelect(match.team1)}
          >
            <span className="font-semibold text-white">{match.team1}</span>
            {selectedWinner === match.team1 && (
              <span className="bg-green-600 text-white px-4 py-1 rounded-full ml-4">Winner</span>
            )}
          </div>
          <div
            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all ${
              selectedWinner === match.team2
                ? 'bg-green-700/70 border border-green-500/50'
                : 'bg-gray-800/50 hover:bg-gray-700/50'
            }`}
            onClick={() => handleWinnerSelect(match.team2)}
          >
            <span className="font-semibold text-white">{match.team2}</span>
            {selectedWinner === match.team2 && (
              <span className="bg-green-600 text-white px-4 py-1 rounded-full ml-4">Winner</span>
            )}
          </div>
          <div
            className={`flex items-center gap-2 p-4 rounded-lg cursor-pointer transition-all border ${
              selectedWinner === 'draw'
                ? 'bg-gradient-to-r from-yellow-500/30 to-orange-500/30 border-yellow-500/50'
                : 'border-gray-600 hover:border-yellow-500/30 hover:bg-yellow-500/10'
            }`}
            onClick={() => handleWinnerSelect('draw')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={selectedWinner === 'draw' ? 'text-yellow-400' : 'text-gray-400'}>
              <circle cx="12" cy="12" r="10"/>
              <path d="M8 12h8"/>
            </svg>
            <span className={`font-semibold ${selectedWinner === 'draw' ? 'text-yellow-400' : 'text-gray-300'}`}>Match Draw</span>
            {selectedWinner === 'draw' && (
              <span className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-3 py-1 rounded-full text-sm ml-4">Draw</span>
            )}
          </div>
          {showConfirm && (
            <div className="mt-6 grid grid-cols-2 gap-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfirmResult(selectedWinner)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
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

const DoubleEliminationFinalFixtures = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const tournamentState = location.state || {};
  const {
    tournamentName = "Tournament",
    matches = {},
    players = [],
    fixtureType = "Double Elimination",
  } = tournamentState;

  // Flatten all matches from all rounds into a single array
  const allMatches = Object.values(matches).flat();
  const [matchResults, setMatchResults] = useState(
    allMatches.map(match => ({ ...match, winner: null }))
  );

  // Propagate winner references
  const propagateWinner = (updatedResults, matchNumber, winner) => {
    const winnerRef = `Winner of Match ${matchNumber}`;
    return updatedResults.map(match => {
      let updated = { ...match };
      if (match.team1 === winnerRef) updated.team1 = winner;
      if (match.team2 === winnerRef) updated.team2 = winner;
      return updated;
    });
  };

  const handleUpdateResult = (matchNumber, winner) => {
    setMatchResults(prevResults => {
      const updated = prevResults.map(match =>
        match.matchNumber === matchNumber ? { ...match, winner } : match
      );
      return propagateWinner(updated, matchNumber, winner);
    });
  };

  // --- Finals Extraction Logic ---
  // Find Grand Final and Losers Final (if present)
  const grandFinal = matchResults.find(
    m => (m.label && m.label.toLowerCase().includes('grand final')) || (m.round && m.round.toLowerCase().includes('grand final'))
  );
  const losersFinal = matchResults.find(
    m => (m.label && m.label.toLowerCase().includes('losers final')) || (m.round && m.round.toLowerCase().includes('losers final'))
  );
  // All other matches (not finals)
  const nonFinalMatches = matchResults.filter(
    m => m !== grandFinal && m !== losersFinal
  );

  // --- Save Results Handler ---
  const handleSaveResults = () => {
    // For now, just show a confirmation
    alert('Results saved! (Confirmation only, no backend call)');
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
      <div className="relative z-10 w-full flex flex-col">
        <Navbar />
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/double-elimination')} />
        </div>
        {/* EDIT MATCHES Button */}
        <button
          className="absolute top-20 right-8 z-30 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-200"
          onClick={() => {
            navigate('/double-elimination', {
              state: {
                ...tournamentState,
                matches,
                players,
                fixtureType,
                tournamentName
              }
            });
          }}
        >
          EDIT MATCHES
        </button>
        <main className="container mx-auto px-4 py-8">
          {/* Header Section */}
          <div className="mb-8 mt-32">
            <div className="bg-black/40 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/10">
              <h1 className="text-3xl font-bold text-white mb-2">
                {tournamentName}
              </h1>
              <div className="flex items-center gap-4 text-gray-300">
                <span>{tournamentState.currentSport || 'Sport'}</span>
                <span>•</span>
                <span>Double Elimination</span>
              </div>
            </div>
          </div>
          {/* Non-Final Matches Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mb-12">
            {nonFinalMatches.map(match => (
              <MatchCard key={match.matchNumber} match={match} onUpdateResult={handleUpdateResult} />
            ))}
          </div>
          {/* Losers Final Section (if present) */}
          {losersFinal && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-4 text-yellow-400 text-center">Losers Final</h2>
              <div className="flex justify-center">
                <div className="max-w-lg w-full">
                  <MatchCard match={losersFinal} onUpdateResult={handleUpdateResult} />
                </div>
              </div>
            </div>
          )}
          {/* Grand Final Section */}
          {grandFinal && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-4 text-green-400 text-center">Grand Final</h2>
              <div className="flex justify-center">
                <div className="max-w-lg w-full">
                  <MatchCard match={grandFinal} onUpdateResult={handleUpdateResult} />
                </div>
              </div>
            </div>
          )}
          {/* Save Results Button */}
          <div className="mt-8 flex justify-end">
            <button
              onClick={handleSaveResults}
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

export default DoubleEliminationFinalFixtures;
