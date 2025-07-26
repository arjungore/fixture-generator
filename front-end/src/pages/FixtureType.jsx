import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';

// AnimatedButton component
function AnimatedButton({ color, children, onClick, disabled }) {
  const [active, setActive] = React.useState(false);

  let activeClass = '';
  let normalClass = '';
  if (color === 'green') {
    // Use #7ED321 for all green button states, with black text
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

const FixtureType = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedSports = location.state?.selectedSports || [];
  const tournamentName = location.state?.tournamentName || '';
  const image = location.state?.image || 'https://t4.ftcdn.net/jpg/06/11/16/57/360_F_611165726_ZFyJWXgo1KfS0JRkqfP5OhJU3pYVLjow.jpg';
  
  const [currentSportIndex, setCurrentSportIndex] = useState(0);
  const [fixtureData, setFixtureData] = useState({});
  const [formData, setFormData] = useState({
    fixtureType: '',
    numberOfTeams: '',
    matchType: ''
  });
  const [numTeamsError, setNumTeamsError] = useState('');

  const currentSport = selectedSports[currentSportIndex] || 'No Sport Selected';

  const fixtureTypes = [
    'Single Elimination',
    'Double Elimination',
    'Round Robin',
    'Group + Knockout'
  ];

  const matchTypes = [
    'Team vs Team',
    'Individual',
    'Group Stage',
    'Best of 3',
    'Best of 5'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (field === 'numberOfTeams') {
      if (!value || parseInt(value) < 2) {
        setNumTeamsError('At least 2 participants are required.');
      } else {
        setNumTeamsError('');
      }
    }
  };

  const handleNext = () => {
    // Save current sport's fixture data
    const updatedFixtureData = {
      ...fixtureData,
      [currentSport]: formData
    };
    setFixtureData(updatedFixtureData);

    if (currentSportIndex < selectedSports.length - 1) {
      // Move to next sport
      setCurrentSportIndex(prev => prev + 1);
      // Load saved data for next sport or reset form
      const nextSport = selectedSports[currentSportIndex + 1];
      setFormData(updatedFixtureData[nextSport] || {
        fixtureType: '',
        numberOfTeams: '',
        matchType: ''
      });
    } else {
      // All sports configured, navigate to player upload page
      navigate('/upload-players', { 
        state: { 
          selectedSports,
          fixtureData: updatedFixtureData,
          tournamentName,
          image
        }
      });
    }
  };

  const handleSportClick = (index) => {
    // Save current form data before switching
    const updatedFixtureData = {
      ...fixtureData,
      [currentSport]: formData
    };
    setFixtureData(updatedFixtureData);
    
    // Switch to selected sport
    setCurrentSportIndex(index);
    const selectedSport = selectedSports[index];
    setFormData(updatedFixtureData[selectedSport] || {
      fixtureType: '',
      numberOfTeams: '',
      matchType: ''
    });
  };

  const isFormValid = formData.fixtureType && formData.numberOfTeams && formData.matchType && !numTeamsError;
  const isLastSport = currentSportIndex === selectedSports.length - 1;

  // Add a mapping for sport logos
  const sportLogos = {
    'Cricket': 'https://cdn-icons-png.flaticon.com/128/861/861512.png',
    'Football': 'https://cdn-icons-png.flaticon.com/128/861/861511.png',
    'Basketball': 'https://cdn-icons-png.flaticon.com/128/861/861510.png',
    'Swimming': 'https://cdn-icons-png.flaticon.com/128/861/861513.png',
    'Tennis': 'https://cdn-icons-png.flaticon.com/128/861/861514.png',
    '8 Ball Pool': 'https://cdn-icons-png.flaticon.com/128/1041/1041916.png',
    'Volleyball': 'https://cdn-icons-png.flaticon.com/128/861/861515.png',
    'Others': 'https://cdn-icons-png.flaticon.com/128/1822/1822921.png',
  };

  if (selectedSports.length === 0) {
    return (
      <div className="w-full min-h-screen relative text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Sports Selected</h2>
          <button
            onClick={() => navigate('/create-tournament')}
            className="bg-blue-500 hover:bg-blue-600 px-6 py-3 rounded-lg"
          >
            Go Back to Tournament Creation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen relative text-white">
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      
      <div className="relative z-10 w-full min-h-screen flex flex-col pt-16">
        {/* Header */}
        <Navbar />
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/create-tournament')} />
        </div>

        <div className="flex flex-1">
          {/* Sidebar - Sports List */}
          {selectedSports.length > 1 && (
            <div className="group w-20 hover:w-64 transition-all duration-300 bg-black/60 backdrop-blur-sm border-r border-gray-700/50 p-4 flex flex-col items-center overflow-hidden">
              <h3 className="text-lg font-bold mb-4 text-gray-300 tracking-wide w-full text-center group-hover:text-left group-hover:pl-2 transition-all duration-300">
                <span className="hidden group-hover:inline">SPORTS IN TOURNAMENT</span>
                <span className="inline group-hover:hidden">🏆</span>
              </h3>
              <div className="space-y-2 w-full">
                {selectedSports.map((sport, index) => (
                  <button
                    key={sport}
                    onClick={() => handleSportClick(index)}
                    className={`w-full flex items-center gap-3 px-2 py-3 rounded-lg font-semibold transition-all duration-200 overflow-hidden ${
                      index === currentSportIndex
                        ? 'bg-blue-600 text-white shadow-lg'
                        : fixtureData[sport]
                        ? 'bg-green-600/30 text-green-400 border border-green-500/50'
                        : 'bg-gray-800/60 text-gray-300 hover:bg-gray-700/60'
                    }`}
                  >
                    <img src={sportLogos[sport] || sportLogos['Others']} alt={sport} className="w-8 h-8 object-contain" />
                    <span className="hidden group-hover:inline transition-all duration-300">{sport.toUpperCase()}</span>
                    {fixtureData[sport] && (
                      <span className="hidden group-hover:inline text-xs mt-1 opacity-80 ml-2">✓ Configured</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Main Content */}
          <main className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="w-full max-w-2xl">
              {/* Current Sport Header */}
              <div className="text-center mb-8">
                <h1 className="text-2xl font-bold mb-2 text-gray-400">FIXTURE TYPE</h1>
                <h2 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                  {currentSport.toUpperCase()}
                </h2>
                {selectedSports.length > 1 && (
                  <p className="text-sm text-gray-400 mt-2">
                    Sport {currentSportIndex + 1} of {selectedSports.length}
                  </p>
                )}
              </div>

              {/* Form */}
              <div className="bg-black/60 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-700/50 p-12">
                {/* Fixture Type */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2 text-gray-300">
                    FIXTURE TYPE
                  </label>
                  <div className="relative">
                    <select
                      value={formData.fixtureType}
                      onChange={(e) => handleInputChange('fixtureType', e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-gray-800/80 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-green-400 transition appearance-none"
                    >
                      <option value="">Select Fixture Type</option>
                      {fixtureTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                  </div>
                </div>

                {/* Number of Teams/Players */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2 text-gray-300">
                    NUMBER OF TEAMS/PLAYERS
                  </label>
                  <input
                    type="number"
                    value={formData.numberOfTeams}
                    onChange={(e) => handleInputChange('numberOfTeams', e.target.value)}
                    placeholder="Enter Number of teams/players"
                    className="w-full px-4 py-3 rounded-lg bg-gray-800/80 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-green-400 transition"
                    min="2"
                  />
                  {numTeamsError && (
                    <div className="text-red-400 text-sm mt-2">{numTeamsError}</div>
                  )}
                </div>

                {/* Match Type */}
                <div className="mb-8">
                  <label className="block text-sm font-semibold mb-2 text-gray-300">
                    MATCH TYPE
                  </label>
                  <div className="relative">
                    <select
                      value={formData.matchType}
                      onChange={(e) => handleInputChange('matchType', e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-gray-800/80 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-green-400 transition appearance-none"
                    >
                      <option value="">Choose match type</option>
                      {matchTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                  </div>
                </div>

                {/* Next Button */}
                <div className="flex justify-center">
                  <AnimatedButton
                    color="green"
                    onClick={handleNext}
                    disabled={!isFormValid}
                  >
                    NEXT
                  </AnimatedButton>
                </div>
              </div>
            </div>
          </main>
        </div>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default FixtureType;
