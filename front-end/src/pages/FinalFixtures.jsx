import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Edit3, Settings, ArrowLeft, Shield, Trophy, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';

// AnimatedButton component
function AnimatedButton({ color, children, onClick, disabled }) {
  const [active, setActive] = React.useState(false);

  let activeClass = '';
  let normalClass = '';
  if (color === 'green') {
    activeClass = 'border-2 border-[#7ED321] bg-[#7ED321]/20 text-black shadow-green-300/40';
    normalClass = disabled 
      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
      : 'bg-[#7ED321] text-black hover:bg-[#6fc41a] active:bg-[#6fc41a] shadow-2xl hover:shadow-green-300/30';
  } else if (color === 'blue') {
    activeClass = 'border-2 border-blue-400 bg-blue-600/20 text-blue-400';
    normalClass = disabled
      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
      : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-2xl hover:shadow-blue-500/30';
  } else {
    activeClass = 'border-2 border-gray-400 bg-gray-600/20 text-gray-400';
    normalClass = 'bg-gray-400 text-white';
  }

  return (
    <button
      className={
        (active && !disabled ? activeClass : normalClass) +
        ' font-bold py-3 px-8 rounded-xl min-w-32 text-base transition-all duration-150'
      }
      style={{ outline: active ? 'none' : undefined }}
      onMouseDown={() => !disabled && setActive(true)}
      onMouseUp={() => setActive(false)}
      onMouseLeave={() => setActive(false)}
      onMouseEnter={() => !disabled && setActive(true)}
      onTouchStart={() => !disabled && setActive(true)}
      onTouchEnd={() => setActive(false)}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

// Group colors for visual distinction
const groupColors = [
  '#FF3366', // Red
  '#7ED321', // Green  
  '#3366FF', // Blue
  '#FF9933', // Orange
  '#9933FF', // Purple
  '#33CCFF', // Cyan
];

// Match rounds mapping
const matchRounds = {
  8: 'Quarter Finals',
  4: 'Semi Finals',
  2: 'Finals'
};

// FixtureCard component
function FixtureCard({ fixture, index, onUpdateResult, onEditFixture, fixturesLength }) {
  const team1Color = groupColors[index % groupColors.length];
  const team2Color = groupColors[(index + 1) % groupColors.length];
  const [showResultModal, setShowResultModal] = useState(false);

  const ResultModal = () => (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex items-center justify-center z-50">
      <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Update Match Result</h3>
          <button 
            onClick={() => setShowResultModal(false)}
            className="text-gray-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={() => {
              onUpdateResult(fixture.id, fixture.team1);
              setShowResultModal(false);
            }}
            className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold flex items-center justify-center space-x-2"
          >
            <span>{fixture.team1} Wins</span>
            <Trophy size={18} />
          </button>
          
          <button
            onClick={() => {
              onUpdateResult(fixture.id, fixture.team2);
              setShowResultModal(false);
            }}
            className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold flex items-center justify-center space-x-2"
          >
            <span>{fixture.team2} Wins</span>
            <Trophy size={18} />
          </button>
          
          <button
            onClick={() => {
              onUpdateResult(fixture.id, 'draw');
              setShowResultModal(false);
            }}
            className="w-full py-3 px-4 rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-semibold"
          >
            Match Draw
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative bg-black/80 rounded-2xl shadow-2xl border border-gray-700/50 p-6 mb-6 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/20 max-w-5xl mx-auto min-h-[100px]">
      {showResultModal && <ResultModal />}

      {/* Match Status Badge */}
      <div className="absolute top-3 left-6">
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
          fixture.result === 'TBD' 
            ? 'bg-yellow-500 text-black'
            : fixture.result === 'draw'
            ? 'bg-gray-500 text-white'
            : 'bg-[#7ED321] text-black'
        }`}>
          {fixture.result === 'TBD' 
            ? 'Upcoming'
            : fixture.result === 'draw'
            ? 'Draw'
            : `Winner: ${fixture.result}`}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="absolute top-3 right-6 flex space-x-2">
        <button
          onClick={() => setShowResultModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-full font-semibold transition-all duration-200 hover:scale-105 text-sm"
        >
          Update Result
        </button>
        <button
          onClick={() => onEditFixture(fixture.id)}
          className="bg-white/10 hover:bg-white/20 border border-white/30 text-white px-4 py-1.5 rounded-full font-semibold transition-all duration-200 hover:scale-105 text-sm"
        >
          Edit Details
        </button>
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-between mt-8 mb-4">
        {/* Team 1 Section */}
        <div className="flex items-center space-x-4 w-1/3">
          <div 
            className={`w-14 h-14 rounded-lg flex items-center justify-center border-3 shadow-lg ${
              fixture.result === fixture.team1 ? 'ring-4 ring-yellow-400 ring-opacity-50' : ''
            }`}
            style={{ borderColor: team1Color, backgroundColor: `${team1Color}20` }}
          >
            <Shield size={28} style={{ color: team1Color }} />
          </div>
          <div className="flex flex-col">
            <h3 
              className="text-xl font-bold tracking-wide"
              style={{ color: team1Color }}
            >
              {fixture.team1}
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
            <h3 
              className="text-xl font-bold tracking-wide"
              style={{ color: team2Color }}
            >
              {fixture.team2}
            </h3>
            <div className="text-gray-400 text-xs">AWAY</div>
          </div>
          <div 
            className={`w-14 h-14 rounded-lg flex items-center justify-center border-3 shadow-lg ${
              fixture.result === fixture.team2 ? 'ring-4 ring-yellow-400 ring-opacity-50' : ''
            }`}
            style={{ borderColor: team2Color, backgroundColor: `${team2Color}20` }}
          >
            <Shield size={28} style={{ color: team2Color }} />
          </div>
        </div>
      </div>

      {/* Bottom Details + Date/Time (side by side) */}
      <div className="flex flex-row items-center justify-center pt-3 border-t border-gray-700/50 space-x-4">
        <div className="bg-gray-800/50 rounded-lg px-4 py-1">
          <span className="text-gray-300 text-xs font-medium">
            Match #{fixture.id} • {matchRounds[fixturesLength] || 'Round of ' + fixturesLength}
          </span>
        </div>
        <div className="bg-black/40 rounded-lg px-4 py-2 border border-gray-600/50">
          <div className="flex items-center space-x-3 text-gray-300 text-sm">
            <div className="flex items-center space-x-1">
              <Calendar size={14} className="text-blue-400" />
              <span className="font-semibold">{new Date(fixture.date).toLocaleDateString()}</span>
            </div>
            <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
            <div className="flex items-center space-x-1">
              <Clock size={14} className="text-green-400" />
              <span className="font-semibold">{fixture.time}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const FinalFixtures = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  console.log('Location state:', location.state); // Debug log

  // Get data from previous page
  const { 
    currentSport = 'Football',
    tournamentName = 'Tournament',
    fixtures: initialFixtures = []
  } = location.state || {};

  console.log('Initial fixtures:', initialFixtures); // Debug log

  const [fixtures, setFixtures] = useState(initialFixtures.length > 0 ? initialFixtures : [
    {
      id: 1,
      team1: 'Team A1',
      team2: 'Team B2',
      date: '2024-03-15',
      time: '14:00',
      result: 'TBD'
    },
    {
      id: 2,
      team1: 'Team C1',
      team2: 'Team D2',
      date: '2024-03-15',
      time: '16:30',
      result: 'TBD'
    },
    {
      id: 3,
      team1: 'Team E1',
      team2: 'Team F2',
      date: '2024-03-15',
      time: '19:00',
      result: 'TBD'
    },
    {
      id: 4,
      team1: 'Team B1',
      team2: 'Team A2',
      date: '2024-03-16',
      time: '14:00',
      result: 'TBD'
    }
  ]);

  console.log('Current fixtures:', fixtures); // Debug log

  const handleUpdateResult = (fixtureId, result) => {
    setFixtures(prevFixtures => 
      prevFixtures.map(fixture => 
        fixture.id === fixtureId 
          ? { ...fixture, result }
          : fixture
      )
    );
  };

  const handleEditFixture = (fixtureId) => {
    // Navigate to edit fixture page or show modal
    console.log('Edit fixture:', fixtureId);
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen w-full relative text-white overflow-x-hidden">
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      <div className="relative z-10 w-full flex flex-col">
        <Navbar />
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate(-1)} />
        </div>
        <div className="container mx-auto px-4 py-8">
          {/* Tournament Info */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <button
                onClick={handleBack}
                className="flex items-center space-x-2 text-gray-400 hover:text-white mb-4"
              >
                <ArrowLeft size={20} />
                <span>Back</span>
              </button>
              <h1 className="text-4xl font-bold mb-2 text-white">{tournamentName}</h1>
              <p className="text-gray-400">
                {matchRounds[fixtures.length] || 'Round of ' + fixtures.length} • {currentSport}
              </p>
            </div>
          </div>

          {/* Fixtures List */}
          <div className="space-y-6">
            {fixtures.map((fixture, index) => (
              <FixtureCard
                key={fixture.id}
                fixture={fixture}
                index={index}
                onUpdateResult={handleUpdateResult}
                onEditFixture={handleEditFixture}
                fixturesLength={fixtures.length}
              />
            ))}
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default FinalFixtures;