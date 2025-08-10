import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Calendar, Clock, Trophy, Shield, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';
import { tournamentAPI } from '../utils/api';

const MatchCard = ({ match, onUpdateResult }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState(match.winner);

  useEffect(() => {
    if (!match.winner && (match.team1 === 'BYE' || match.team2 === 'BYE')) {
      const winner = match.team1 === 'BYE' ? match.team2 : match.team1;
      handleConfirmResult(winner);
    }
  }, [match]);

  const handleConfirmResult = (winner) => {
    onUpdateResult(match.id, winner);
    setSelectedWinner(winner);
    setShowResultModal(false);
  };

  const ResultModal = () => (
    <div className="absolute inset-0 bg-black/90 backdrop-blur-md rounded-2xl flex items-center justify-center z-50">
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 rounded-2xl border border-gray-600/50 w-full max-w-lg shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-2xl font-bold text-white">Update Match Result</h3>
            <p className="text-gray-400 text-sm mt-1">Choose the winner for this match</p>
          </div>
          <button 
            onClick={() => setShowResultModal(false)}
            className="text-gray-400 hover:text-white hover:bg-gray-700/50 p-2 rounded-lg transition-all duration-200"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-3">
          {match.team1 !== 'BYE' && (
            <button
              onClick={() => {
                handleConfirmResult(match.team1);
              }}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold flex items-center justify-between transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-blue-500/25 group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <Shield size={20} className="text-white" />
                </div>
                <span className="text-lg">{match.team1} Wins</span>
              </div>
              <Trophy size={20} className="text-yellow-300" />
            </button>
          )}
          
          {match.team2 !== 'BYE' && (
            <button
              onClick={() => {
                handleConfirmResult(match.team2);
              }}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-semibold flex items-center justify-between transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-purple-500/25 group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <Shield size={20} className="text-white" />
                </div>
                <span className="text-lg">{match.team2} Wins</span>
              </div>
              <Trophy size={20} className="text-yellow-300" />
            </button>
          )}

          {/* Clear Winner Option */}
          {match.winner && (
            <>
              <div className="my-4 border-t border-gray-600/50"></div>
              <button
                onClick={() => {
                  handleConfirmResult(null);
                }}
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white font-semibold flex items-center justify-center space-x-2 transition-all duration-300 transform hover:scale-[1.02] shadow-lg group"
              >
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <X size={16} className="text-white" />
                </div>
                <span>Clear Winner</span>
              </button>
            </>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-600/50">
          <p className="text-xs text-gray-500 text-center">
            Match #{match.id} • {match.round}
          </p>
        </div>
      </div>
    </div>
  );

  // If match has a BYE, render a simplified version
  if (match.team1 === 'BYE' || match.team2 === 'BYE') {
    const winner = match.team1 === 'BYE' ? match.team2 : match.team1;
    return (
      <div className="relative bg-black/40 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
        {/* Match Status Badge */}
        <div className="absolute top-3 left-6">
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-[#7ED321] text-black">
            Winner: {winner}
          </span>
        </div>

        {/* Main Content */}
        <div className="flex items-center justify-between mt-8 mb-4">
          {/* Team 1 Section */}
          <div className="flex items-center space-x-4 w-1/3">
            <div className={`w-14 h-14 rounded-lg flex items-center justify-center border border-gray-600/50 ${
              match.team1 === 'BYE' ? 'bg-gray-800/50' : 'bg-black/40 ring-4 ring-[#7ED321] ring-opacity-50'
            }`}>
              {match.team1 === 'BYE' ? (
                <span className="text-gray-500 text-xs font-bold">BYE</span>
              ) : (
                <Shield size={28} className="text-white" />
              )}
            </div>
            <div className="flex flex-col">
              <h3 className={`text-xl font-bold tracking-wide ${match.team1 === 'BYE' ? 'text-gray-500' : 'text-white'}`}>
                {match.team1}
              </h3>
              <div className="text-gray-400 text-xs">TEAM 1</div>
            </div>
          </div>

          {/* VS Section */}
          <div className="flex flex-col items-center w-1/3 justify-center">
            <div className="relative mb-2">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg blur-lg"></div>
              <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl shadow-lg">
                <span className="text-2xl font-extrabold tracking-widest">VS</span>
              </div>
            </div>
          </div>

          {/* Team 2 Section */}
          <div className="flex items-center justify-end space-x-4 w-1/3">
            <div className="flex flex-col text-right">
              <h3 className={`text-xl font-bold tracking-wide ${match.team2 === 'BYE' ? 'text-gray-500' : 'text-white'}`}>
                {match.team2}
              </h3>
              <div className="text-gray-400 text-xs">TEAM 2</div>
            </div>
            <div className={`w-14 h-14 rounded-lg flex items-center justify-center border border-gray-600/50 ${
              match.team2 === 'BYE' ? 'bg-gray-800/50' : 'bg-black/40 ring-4 ring-[#7ED321] ring-opacity-50'
            }`}>
              {match.team2 === 'BYE' ? (
                <span className="text-gray-500 text-xs font-bold">BYE</span>
              ) : (
                <Shield size={28} className="text-white" />
              )}
            </div>
          </div>
        </div>

        {/* Bottom Details */}
        <div className="flex flex-row items-center justify-center pt-3 border-t border-gray-700/50 space-x-4">
          <div className="bg-gray-800/50 rounded-lg px-4 py-1">
            <span className="text-gray-300 text-xs font-medium">
              Match #{match.id} • {match.round}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-black/40 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
      {showResultModal && <ResultModal />}

      {/* Match Status Badge */}
      <div className="absolute top-3 left-6">
        <span className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide shadow-lg ${
          !match.winner 
            ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-black'
            : 'bg-gradient-to-r from-green-400 to-emerald-500 text-black'
        }`}>
          {!match.winner 
            ? 'Pending'
            : `Winner: ${match.winner}`}
        </span>
      </div>

      {/* Action Button */}
      <div className="absolute top-3 right-6">
        <button
          onClick={() => setShowResultModal(true)}
          className={`px-5 py-2 rounded-full font-semibold transition-all duration-200 hover:scale-105 text-sm shadow-lg ${
            !match.winner
              ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
              : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white'
          }`}
        >
          {!match.winner ? 'Set Winner' : 'Edit Result'}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-between mt-8 mb-4">
        {/* Team 1 Section */}
        <div className="flex items-center space-x-4 w-1/3">
          <div className={`w-16 h-16 rounded-xl flex items-center justify-center border-2 transition-all duration-300 ${
            match.winner === match.team1 
              ? 'border-green-400 bg-gradient-to-br from-green-500/30 to-emerald-500/30 ring-4 ring-green-400/50 shadow-lg shadow-green-400/25' 
              : 'border-gray-600/50 bg-black/40 hover:border-gray-500'
          }`}>
            <Shield size={32} className={`transition-colors duration-300 ${
              match.winner === match.team1 ? 'text-green-300' : 'text-white'
            }`} />
          </div>
          <div className="flex flex-col">
            <h3 className={`text-xl font-bold tracking-wide transition-colors duration-300 ${
              match.winner === match.team1 ? 'text-green-300' : 'text-white'
            }`}>
              {match.team1}
            </h3>
            <div className="text-gray-400 text-xs uppercase tracking-wider">Team 1</div>
          </div>
        </div>

        {/* VS Section */}
        <div className="flex flex-col items-center w-1/3 justify-center">
          <div className="relative mb-2">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl blur-lg animate-pulse"></div>
            <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl shadow-xl border border-white/10">
              <span className="text-2xl font-extrabold tracking-widest">VS</span>
            </div>
          </div>
        </div>

        {/* Team 2 Section */}
        <div className="flex items-center justify-end space-x-4 w-1/3">
          <div className="flex flex-col text-right">
            <h3 className={`text-xl font-bold tracking-wide transition-colors duration-300 ${
              match.winner === match.team2 ? 'text-green-300' : 'text-white'
            }`}>
              {match.team2}
            </h3>
            <div className="text-gray-400 text-xs uppercase tracking-wider">Team 2</div>
          </div>
          <div className={`w-16 h-16 rounded-xl flex items-center justify-center border-2 transition-all duration-300 ${
            match.winner === match.team2 
              ? 'border-green-400 bg-gradient-to-br from-green-500/30 to-emerald-500/30 ring-4 ring-green-400/50 shadow-lg shadow-green-400/25' 
              : 'border-gray-600/50 bg-black/40 hover:border-gray-500'
          }`}>
            <Shield size={32} className={`transition-colors duration-300 ${
              match.winner === match.team2 ? 'text-green-300' : 'text-white'
            }`} />
          </div>
        </div>
      </div>

      {/* Bottom Details */}
      <div className="flex flex-row items-center justify-center pt-3 border-t border-gray-700/50 space-x-4">
        <div className="bg-gray-800/50 rounded-lg px-4 py-1">
          <span className="text-gray-300 text-xs font-medium">
            Match #{match.id} • {match.round}
          </span>
        </div>
      </div>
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

  // Utility to get tournament draft from localStorage
  const getTournamentDraft = () => {
    const draft = localStorage.getItem('tournamentDraft');
    return draft ? JSON.parse(draft) : null;
  };

  const tournamentState = location.state || getTournamentDraft();

  useEffect(() => {
    if (!tournamentState) {
      alert('No tournament data found. Please start the tournament creation process.');
      navigate('/');
    }
  }, [tournamentState, navigate]);

  const {
    tournamentName = "Tournament",
    currentSport = "Sport",
    matches = [],
    selectedSports = [],
    fixtureData = {},
    totalParticipants,
    startDate,
    endDate,
    location: tournamentLocation,
    players = [],
    useSeeds,
    useSpecialSeeding,
    seedingConfiguration,
    tournamentId: stateTournamentId,
    // ... any other fields you want to pass
  } = tournamentState || {};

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
      
      // If winner is null (clearing), we need to handle propagation differently
      if (winner === null) {
        // Clear any matches that depend on this match result
        const winnerRef = `Winner of Match ${matchId}`;
        return updated.map(match => {
          let newTeam1 = match.team1;
          let newTeam2 = match.team2;
          let shouldClearWinner = false;
          
          if (match.team1 === winnerRef) {
            newTeam1 = winnerRef; // Keep the reference
            shouldClearWinner = true;
          }
          if (match.team2 === winnerRef) {
            newTeam2 = winnerRef; // Keep the reference
            shouldClearWinner = true;
          }
          
          if (shouldClearWinner) {
            return { ...match, team1: newTeam1, team2: newTeam2, winner: null };
          }
          return match;
        });
      }
      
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
      
      <div className="relative z-10 w-full flex flex-col">
        <Navbar />
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/single-elimination')} />
        </div>
        {/* EDIT MATCHES Button */}
        <button
          className="absolute top-20 right-8 z-30 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-200"
          onClick={() => {
            navigate('/single-elimination', {
              state: {
                ...tournamentState,
                matches,
                players,
                currentSport,
                tournamentId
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
                <span>{currentSport}</span>
                <span>•</span>
                <span>Single Elimination</span>
              </div>
            </div>
          </div>

          {/* Round Sections */}
          {Array.from(new Set(matchResults.map(match => match.round))).map((round, roundIndex) => (
            <div key={roundIndex} className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-[#95C11F]">
                {round}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {matchResults
                  .filter(match => match.round === round)
                  .map(match => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      onUpdateResult={handleUpdateResult}
                    />
                  ))}
              </div>
            </div>
          ))}

          {/* Save Button */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={async () => {
                try {
                  // Build the sportsSelected array for this sport
                  // Extract seed and specialSeed arrays from seedingConfiguration or players
                  let seed = [];
                  let specialSeed = [];
                  if (tournamentState.seedingConfiguration) {
                    // If seedingSlots present, use those
                    if (Array.isArray(tournamentState.seedingConfiguration.seedingSlots)) {
                      seed = tournamentState.seedingConfiguration.seedingSlots
                        .filter(slot => slot.player)
                        .map(slot => slot.player.name);
                    }
                    // If specialSlots present, use those
                    if (Array.isArray(tournamentState.seedingConfiguration.specialSlots)) {
                      specialSeed = tournamentState.seedingConfiguration.specialSlots
                        .filter(slot => slot.player && slot.round)
                        .map(slot => ({ playerName: slot.player.name, position: slot.round }));
                    }
                  }
                  const seedingConfiguration = {
                    ...tournamentState.seedingConfiguration,
                    seed,
                    specialSeed
                  };
                  const sportObj = {
                    sportName: tournamentState.currentSport || currentSport,
                    fixtureType: tournamentState.fixtureType || '',
                    players: (players || []).map(p => typeof p === 'string' ? p : p.name || p),
                    seedingConfiguration,
                    matches: matches || [],
                    results: matchResults || []
                  };
                  // Build the full tournament object
                  const tournamentData = {
                    name: tournamentState.name || tournamentState.tournamentName || tournamentName,
                    image: tournamentState.image || '',
                    startDate: tournamentState.startDate || startDate,
                    endDate: tournamentState.endDate || endDate,
                    location: tournamentLocation,
                    numberOfParticipants: tournamentState.numberOfParticipants || (players ? players.length : 0),
                    sportsSelected: [sportObj]
                  };
                  await tournamentAPI.create(tournamentData);
                  alert('Results and tournament saved successfully!');
                  navigate('/');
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