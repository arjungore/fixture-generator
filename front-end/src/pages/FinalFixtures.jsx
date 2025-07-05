import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Edit3, Settings, ArrowLeft, Shield } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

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

// FixtureCard component
function FixtureCard({ fixture, index, onEditFixture }) {
  const team1Color = groupColors[index % groupColors.length];
  const team2Color = groupColors[(index + 1) % groupColors.length];

  return (
    <div className="relative bg-gradient-to-r from-gray-900 via-black to-gray-900 rounded-2xl shadow-2xl border border-gray-700/50 p-6 mb-6 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/20 max-w-5xl mx-auto min-h-[100px]">
      
      {/* Match Type Badge */}
      <div className="absolute top-3 left-6">
        <span className="bg-[#7ED321] text-black px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
          Knockout Stage
        </span>
      </div>

      {/* Edit Button */}
      <div className="absolute top-3 right-6">
        <button
          onClick={() => onEditFixture(fixture.id)}
          className="bg-white/10 hover:bg-white/20 border border-white/30 text-white px-4 py-1.5 rounded-full font-semibold transition-all duration-200 hover:scale-105 text-sm"
        >
          Edit Fixture
        </button>
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-between mt-8 mb-4">
        
        {/* Team 1 Section */}
        <div className="flex items-center space-x-4 w-1/3">
          <div 
            className="w-14 h-14 rounded-lg flex items-center justify-center border-3 shadow-lg"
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
        <div className="flex items-center space-x-6 w-1/3 justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg blur-lg"></div>
            <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-xl shadow-lg">
              <span className="text-2xl font-extrabold tracking-widest">VS</span>
            </div>
          </div>
          
          {/* Match Details */}
          <div className="bg-black/40 rounded-lg px-4 py-2 border border-gray-600/50">
            <div className="flex items-center space-x-3 text-gray-300 text-sm">
              <div className="flex items-center space-x-1">
                <Calendar size={14} className="text-blue-400" />
                <span className="font-semibold">{fixture.date}</span>
              </div>
              <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <Clock size={14} className="text-green-400" />
                <span className="font-semibold">{fixture.time}</span>
              </div>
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
            className="w-14 h-14 rounded-lg flex items-center justify-center border-3 shadow-lg"
            style={{ borderColor: team2Color, backgroundColor: `${team2Color}20` }}
          >
            <Shield size={28} style={{ color: team2Color }} />
          </div>
        </div>
      </div>

      {/* Bottom Details */}
      <div className="flex justify-center items-center pt-3 border-t border-gray-700/50">
        <div className="bg-gray-800/50 rounded-lg px-4 py-1">
          <span className="text-gray-300 text-xs font-medium">Match #{fixture.id} • Quarter Final</span>
        </div>
      </div>
    </div>
  );
}

const FinalFixtures = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get data from previous page
  const { 
    currentSport = 'Football'
  } = location.state || {};

  // Mock fixtures data - in real app this would be generated from group results
  const fixtures = [
    {
      id: 1,
      team1: 'Team A1',
      team2: 'Team B2',
      date: '2025-01-15',
      time: '14:00',
      result: 'TBD'
    },
    {
      id: 2,
      team1: 'Team C1',
      team2: 'Team D2',
      date: '2025-01-15',
      time: '16:30',
      result: 'TBD'
    },
    {
      id: 3,
      team1: 'Team E1',
      team2: 'Team F2',
      date: '2025-01-15',
      time: '19:00',
      result: 'TBD'
    },
    {
      id: 4,
      team1: 'Team B1',
      team2: 'Team A2',
      date: '2025-01-16',
      time: '14:00',
      result: 'TBD'
    },
    {
      id: 5,
      team1: 'Team D1',
      team2: 'Team C2',
      date: '2025-01-16',
      time: '16:30',
      result: 'TBD'
    },
    {
      id: 6,
      team1: 'Team F1',
      team2: 'Team E2',
      date: '2025-01-16',
      time: '19:00',
      result: 'TBD'
    }
  ];

  const handleEditFixture = (fixtureId) => {
    // Navigate to edit fixture page or show modal
    console.log('Edit fixture:', fixtureId);
  };

  const handleEditMatchups = () => {
    // Navigate to edit matchups page
    console.log('Edit all matchups');
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="w-full min-h-screen relative text-white overflow-x-hidden">
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      
      <div className="relative z-10 w-full flex flex-col">
        {/* Header */}
        <Navbar />

        {/* Main Content */}
        <main className="flex-1 p-4 pb-20">
          <div className="max-w-6xl mx-auto">
            {/* Page Header */}
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={handleBack}
                className="flex items-center text-gray-300 hover:text-white transition-colors"
              >
                <ArrowLeft size={20} className="mr-2" />
                Back to Groups
              </button>

              <button
                onClick={handleEditMatchups}
                className="flex items-center space-x-2 bg-blue-600/20 hover:bg-blue-600/40 px-4 py-2 rounded-lg transition-all duration-200 border border-blue-500/50"
              >
                <Settings size={16} className="text-blue-400" />
                <span className="text-blue-400 font-semibold">Edit Matchups</span>
              </button>
            </div>

            <div className="text-center mb-12">
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-3">
                FINAL FIXTURE
              </h1>
              <h2 className="text-2xl lg:text-3xl font-bold mb-3 text-gray-400">
                {currentSport.toUpperCase()} - KNOCKOUT STAGE
              </h2>
              <p className="text-lg text-gray-300 max-w-3xl mx-auto">
                Auto-generated knockout stage fixtures based on group results. Edit results and manage fixtures below.
              </p>
            </div>

            {/* Fixtures List */}
            <div className="space-y-8 mb-12">
              {fixtures.map((fixture, index) => (
                <FixtureCard
                  key={fixture.id}
                  fixture={fixture}
                  index={index}
                  onEditFixture={handleEditFixture}
                />
              ))}
            </div>

            {/* Instructions */}
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-blue-300 mb-3">Knockout Stage Instructions:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-blue-200">
                <div>
                  <p className="mb-2">• Click Win/Draw/Loss buttons to set match results</p>
                  <p className="mb-2">• Use "Edit Fixture & Score" to modify details</p>
                </div>
                <div>
                  <p className="mb-2">• Winners advance to the next round automatically</p>
                  <p className="mb-2">• Use "Edit Matchups" to change team pairings</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 mb-16 mt-8">
              <AnimatedButton
                color="blue"
                onClick={handleBack}
              >
                BACK TO GROUPS
              </AnimatedButton>
              <AnimatedButton
                color="green"
                onClick={() => console.log('Save and continue')}
              >
                SAVE & CONTINUE
              </AnimatedButton>
            </div>
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default FinalFixtures;
