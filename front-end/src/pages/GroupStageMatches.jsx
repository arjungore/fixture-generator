import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Trophy, Shield, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';
import tournamentAPI from '../utils/api';

const MatchCard = ({ match, onUpdateResult, tournamentId }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleResultUpdate = async (winner) => {
    console.log('🔴 FRONTEND: handleResultUpdate called with winner:', winner);
    console.log('🔴 FRONTEND: match.id:', match.id);
    console.log('🔴 FRONTEND: tournamentId:', tournamentId);
    
    if (!tournamentId) {
      console.log('🔴 FRONTEND: No tournamentId, using fallback');
      // Fallback to local state update if no tournament ID
      onUpdateResult(match.id, winner);
      return;
    }

    setIsUpdating(true);
    try {
      console.log('🔴 FRONTEND: About to call API updateMatchResult');
      console.log('🔴 FRONTEND: API call params:', { tournamentId, matchId: match.id, result: winner });
      
      // Update result in database - API function expects just the result value
      const result = await tournamentAPI.updateMatchResult(tournamentId, match.id, winner);
      console.log('🔴 FRONTEND: API response:', result);

      // Update local state
      onUpdateResult(match.id, winner);
      console.log('🔴 FRONTEND: Match result updated in database successfully');
    } catch (error) {
      console.error('🔴 DEBUGGING: Error updating match result:', error);
      // Still update local state as fallback
      onUpdateResult(match.id, winner);
    } finally {
      setIsUpdating(false);
    }
  };

  const ResultModal = () => (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex items-center justify-center z-50">
      <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Update Match Result</h3>
          <button 
            onClick={() => setShowResultModal(false)}
            className="text-gray-400 hover:text-white"
            disabled={isUpdating}
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={() => {
              handleResultUpdate(match.team1);
              setShowResultModal(false);
            }}
            disabled={isUpdating}
            className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{match.team1} Wins</span>
            <Trophy size={18} />
          </button>
          
          <button
            onClick={() => {
              handleResultUpdate(match.team2);
              setShowResultModal(false);
            }}
            disabled={isUpdating}
            className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{match.team2} Wins</span>
            <Trophy size={18} />
          </button>
          
          <button
            onClick={() => {
              handleResultUpdate('draw');
              setShowResultModal(false);
            }}
            disabled={isUpdating}
            className="w-full py-3 px-4 rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Match Draw
          </button>

          {isUpdating && (
            <div className="text-center text-gray-400 text-sm">
              Updating match result...
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative bg-black/40 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
      {showResultModal && <ResultModal />}

      {/* Match Status Badge */}
      <div className="absolute top-3 left-6">
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
          match.result === 'TBD' 
            ? 'bg-yellow-500 text-black'
            : match.result === 'draw'
            ? 'bg-gray-500 text-white'
            : 'bg-[#7ED321] text-black'
        }`}>
          {match.result === 'TBD' 
            ? 'Upcoming'
            : match.result === 'draw'
            ? 'Draw'
            : `Winner: ${match.result}`}
        </span>
      </div>

      {/* Action Button */}
      <div className="absolute top-3 right-6">
        <button
          onClick={() => setShowResultModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-full font-semibold transition-all duration-200 hover:scale-105 text-sm"
        >
          Update Result
        </button>
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-between mt-8 mb-4">
        {/* Team 1 Section */}
        <div className="flex items-center space-x-4 w-1/3">
          <div 
            className={`w-14 h-14 rounded-lg flex items-center justify-center border border-gray-600/50 bg-black/40 ${
              match.result === match.team1 ? 'ring-4 ring-[#7ED321] ring-opacity-50' : ''
            }`}
          >
            <Shield size={28} className="text-white" />
          </div>
          <div className="flex flex-col">
            <h3 className="text-xl font-bold tracking-wide text-white">
              {match.team1}
            </h3>
            <div className="text-gray-400 text-xs">HOME</div>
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
            <h3 className="text-xl font-bold tracking-wide text-white">
              {match.team2}
            </h3>
            <div className="text-gray-400 text-xs">AWAY</div>
          </div>
          <div 
            className={`w-14 h-14 rounded-lg flex items-center justify-center border border-gray-600/50 bg-black/40 ${
              match.result === match.team2 ? 'ring-4 ring-[#7ED321] ring-opacity-50' : ''
            }`}
          >
            <Shield size={28} className="text-white" />
          </div>
        </div>
      </div>

      {/* Bottom Details */}
      <div className="flex flex-row items-center justify-center pt-3 border-t border-gray-700/50 space-x-4">
        <div className="bg-gray-800/50 rounded-lg px-4 py-1">
          <span className="text-gray-300 text-xs font-medium">
            Match #{match.id} • {match.group}
          </span>
        </div>
        <div className="bg-black/40 rounded-lg px-4 py-2 border border-gray-600/50">
          <div className="flex items-center space-x-3 text-gray-300 text-sm">
            <div className="flex items-center space-x-1">
              <Calendar size={14} className="text-blue-400" />
              <span className="font-semibold">{new Date(match.date).toLocaleDateString()}</span>
            </div>
            <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
            <div className="flex items-center space-x-1">
              <Clock size={14} className="text-green-400" />
              <span className="font-semibold">{match.time}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const GroupStageMatches = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  console.log('Location state:', location.state); // Debug log
  
  const {
    tournamentName = 'Tournament',
    currentSport = 'Sport',
    matches = [],
    groups = [],
    tournamentId = null,
    selectedSports = [],
    seedingData = {},
    players = [],
    groupConfig = null
  } = location.state || {};

  console.log('Matches:', matches); // Debug log
  console.log('Groups:', groups); // Debug log
  console.log('Tournament ID:', tournamentId); // Debug log

  const [matchResults, setMatchResults] = useState(matches);
  const [loading, setLoading] = useState(false);

  // Load group stage data from database on component mount
  useEffect(() => {
    const loadGroupStageData = async () => {
      console.log('🔵 DEBUGGING: loadGroupStageData called, tournamentId:', tournamentId);
      if (!tournamentId) {
        console.log('🔵 DEBUGGING: No tournamentId, skipping database load');
        return;
      }
      
      setLoading(true);
      try {
        console.log('🔵 DEBUGGING: About to call getGroupStageData API');
        const groupStageData = await tournamentAPI.getGroupStageData(tournamentId);
        console.log('🔵 DEBUGGING: Received group stage data:', groupStageData);
        
        if (groupStageData?.matches) {
          console.log('🔵 DEBUGGING: Setting matches from database:', groupStageData.matches);
          setMatchResults(groupStageData.matches);
        } else {
          console.log('🔵 DEBUGGING: No matches in group stage data');
        }
      } catch (error) {
        console.error('🔵 DEBUGGING: Error loading group stage data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadGroupStageData();
  }, [tournamentId]);

  const handleUpdateResult = async (matchId, winner) => {
    console.log('🟢 DEBUGGING: Main handleUpdateResult called');
    console.log('🟢 DEBUGGING: matchId:', matchId, 'winner:', winner);
    console.log('🟢 DEBUGGING: tournamentId:', tournamentId);
    
    // Update local state immediately for responsive UI
    setMatchResults(prevMatches => 
      prevMatches.map(match => 
        match.id === matchId ? { ...match, result: winner } : match
      )
    );
    console.log('🟢 DEBUGGING: Local state updated');

    // Note: The match result is already updated in the database via the MatchCard component
    // The database update also automatically updates the group standings
  };

  const handleViewResults = () => {
    navigate('/group-results', {
      state: {
        selectedSports,
        currentSport,
        seedingData,
        players,
        tournamentId,
        tournamentName,
        groupConfig,
        // Force refresh of group results page with timestamp
        refreshTimestamp: Date.now()
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen relative text-white flex items-center justify-center bg-black">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Loading group stage matches...</h2>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  console.log('Match Results:', matchResults); // Debug log

  return (
    <div className="min-h-screen relative text-white">
      {/* Stadium Background */}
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
          <BackArrow onClick={() => navigate(-1)} />
        </div>
        
        <main className="container mx-auto px-4 py-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="bg-black/40 backdrop-blur-sm rounded-lg shadow-xl p-6 border border-white/10">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">
                    {tournamentName}
                  </h1>
                  <div className="flex items-center gap-4 text-gray-300">
                    <span>{currentSport}</span>
                    <span>•</span>
                    <span>Group Stage Matches</span>
                  </div>
                </div>
                <button
                  onClick={handleViewResults}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  View Updated Results
                </button>
              </div>
            </div>
          </div>

          {/* Group Sections */}
          {groups.map((group, groupIndex) => (
            <div key={groupIndex} className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-[#95C11F]">
                {group}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {matchResults
                  .filter(match => match.group === group)
                  .map(match => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      onUpdateResult={handleUpdateResult}
                      tournamentId={tournamentId}
                    />
                  ))}
              </div>
            </div>
          ))}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default GroupStageMatches; 