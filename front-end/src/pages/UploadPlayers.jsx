import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Download, Upload, CheckCircle, ChevronRight } from 'lucide-react';
import * as XLSX from 'xlsx';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';
import { tournamentAPI } from '../utils/api';

// AnimatedButton component
function AnimatedButton({ color, children, onClick, disabled }) {
  const [active, setActive] = React.useState(false);

  let activeClass = '';
  let normalClass = '';
  if (color === 'green') {
    activeClass = 'border-2 border-[#7ED321] bg-[#7ED321]/20 text-[#7ED321]';
    normalClass = disabled 
      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
      : 'bg-[#7ED321] hover:bg-[#6bc11c] text-black shadow-2xl hover:shadow-[#7ED321]/30';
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
        ' font-bold py-3 px-8 rounded-xl w-56 text-base transition-all duration-150'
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

// ToggleSwitch component for No/Yes
function ToggleSwitch({ value, onChange, leftLabel = 'No', rightLabel = 'Yes' }) {
  return (
    <div className="flex items-center justify-center">
      <div className="flex shadow-lg backdrop-blur-md" style={{ borderRadius: '0.375rem', overflow: 'hidden', background: 'rgba(20,20,20,0.5)' }}>
        <button
          type="button"
          className={`px-4 py-1.5 font-semibold text-base focus:outline-none transition-all duration-150 border border-[#7ED321] ${
            !value
              ? 'bg-[#7ED321] text-black rounded-l-md border-r-0 shadow-md'
              : 'bg-transparent text-[#BFBFBF] rounded-l-md border-r-0'
          }`}
          style={{ minWidth: 60, height: 36 }}
          onClick={() => onChange(false)}
        >
          {leftLabel}
        </button>
        <button
          type="button"
          className={`px-4 py-1.5 font-semibold text-base focus:outline-none transition-all duration-150 border border-[#7ED321] ${
            value
              ? 'bg-[#7ED321] text-black rounded-r-md shadow-md'
              : 'bg-transparent text-[#BFBFBF] rounded-r-md'
          }`}
          style={{ minWidth: 60, height: 36, borderLeft: 'none' }}
          onClick={() => onChange(true)}
        >
          {rightLabel}
        </button>
      </div>
    </div>
  );
}

const UploadPlayers = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // Receive fixture data for all sports
  const { selectedSports = [], fixtureData = {}, tournamentName = '' } = location.state || {};

  const [currentSportIndex, setCurrentSportIndex] = useState(0);
  const [manualEntryOpen, setManualEntryOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState({});
  const [useSeeds, setUseSeeds] = useState(false);
  const [useSpecialSeeding, setUseSpecialSeeding] = useState(false);

  // Get current sport and its participant count
  const currentSport = selectedSports[currentSportIndex];
  const participantCount = parseInt(fixtureData?.[currentSport]?.numberOfTeams) || 8;

  // Player names state, dynamic to participantCount
  const [playerNames, setPlayerNames] = useState(Array(participantCount).fill(''));

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          // Skip header row and get player names
          const names = jsonData.slice(1).map(row => row[0] || '').filter(name => name);

          // Update player names and show in manual entry
          const newPlayerNames = [...playerNames];  // Keep existing manual entries
          names.forEach((name, index) => {
            // Find first empty slot or append to the end
            const emptyIndex = newPlayerNames.findIndex(n => !n.trim());
            if (emptyIndex !== -1) {
              newPlayerNames[emptyIndex] = name;
            } else {
              newPlayerNames.push(name);
            }
          });

          setPlayerNames(newPlayerNames);
          setManualEntryOpen(true);

          // Update uploaded files state
          setUploadedFiles({
            ...uploadedFiles,
            [currentSport]: file.name
          });
        } catch (error) {
          alert('Error reading Excel file. Please make sure it follows the correct format.');
          console.error('Excel file reading error:', error);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  // Update playerNames array length when participantCount or sport changes
  React.useEffect(() => {
    setPlayerNames(prev => {
      // Ensure we have at least participantCount slots, but don't remove existing players
      const minLength = Math.max(participantCount, prev.length);
      const newArr = Array(minLength).fill('');
      for (let i = 0; i < prev.length; i++) {
        newArr[i] = prev[i];
      }
      return newArr;
    });
  }, [participantCount, currentSport]);
  
  // If no sports data passed, redirect back
  if (selectedSports.length === 0) {
    return (
      <div className="w-full min-h-screen relative text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Tournament Data</h2>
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
  
  // Fixture data for the current sport is available if needed
  // const currentFixtureData = fixtureData[currentSport] || {};
  
  // Sport logos for the sidebar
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
  
  const handleDownloadSample = () => {
    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['Player Name', 'Team (Optional)', 'Contact (Optional)'], // Headers
      ['John Doe', 'Team A', '1234567890'],
      ['Jane Smith', 'Team B', '0987654321'],
      ['Example Player', 'Team C', '5555555555'],
    ]);

    // Set column widths
    const colWidths = [{ wch: 20 }, { wch: 15 }, { wch: 15 }];
    ws['!cols'] = colWidths;

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Players Template');

    // Generate and download the file
    XLSX.writeFile(wb, `${currentSport}_Players_Template.xlsx`);
  };
  
  const handleViewSample = () => {
    // Create a modal or alert showing the expected format
    alert(
      'Expected Excel Format:\n\n' +
      'Column A: Player Name (Required)\n' +
      'Column B: Team Name (Optional)\n' +
      'Column C: Contact Number (Optional)\n\n' +
      'Note: First row should contain headers.\n' +
      `Maximum ${participantCount} players allowed.`
    );
  };
  
  const handleSportClick = (index) => {
    setCurrentSportIndex(index);
  };
  
  const createTournament = async () => {
    try {
      // Calculate total participants across all sports
      const totalParticipants = Object.values(fixtureData).reduce((total, sportData) => {
        return total + (parseInt(sportData.numberOfTeams) || 0);
      }, 0);

      const tournamentData = {
        name: tournamentName,
        selectedSports,
        fixtureData,
        totalParticipants,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        location: 'TBD'
        // players: getPlayerObjects() // REMOVE this line to restore two-step process
      };

      const response = await axios.post('http://localhost:5000/api/tournaments', tournamentData);
      return response.data;
    } catch (error) {
      console.error('Error creating tournament:', error);
      throw error;
    }
  };

  // When navigating to seeding or bracket, build player objects with originalIndex
  const getPlayerObjects = () => {
    return playerNames
      .map((name, idx) => name.trim() ? { name: name.trim(), originalIndex: idx } : null)
      .filter(Boolean);
  };

  const handleGenerateDraw = async () => {
    try {
      // Create the tournament first
      const tournament = await createTournament();
      console.log('Tournament created:', tournament);

      // Get player objects with originalIndex
      const playersList = manualEntryOpen ? getPlayerObjects() : [];

      // Save players to the database if we have any
      if (playersList.length > 0) {
        try {
          await tournamentAPI.uploadPlayers(tournament._id, playersList);
          console.log('Players saved to database');
        } catch (error) {
          console.error('Error saving players:', error);
          // Continue with the flow even if player saving fails
        }
      }

      // Get fixture type for current sport
      const fixtureType = fixtureData?.[currentSport]?.fixtureType;
      
      // Always fetch players from DB for next page
      if (useSeeds || useSpecialSeeding) {
        // Navigate to seeding page
        navigate('/seeding', { 
          state: { 
            selectedSports,
            currentSport,
            playersList: [], // force DB fetch
            useSeeds,
            useSpecialSeeding,
            tournamentId: tournament._id
          }
        });
      } else {
        // Generate draw directly without seeding
        // Determine target page based on fixtureType
        let target = '/group-results';
        if (fixtureType === 'Single Elimination') target = '/single-elimination';
        else if (fixtureType === 'Double Elimination') target = '/double-elimination';
        else if (fixtureType === 'Round Robin') target = '/round-robin';
        // You can add more mappings as needed
        navigate(target, {
          state: {
            selectedSports,
            currentSport,
            players: [], // force DB fetch
            fixtureType,
            tournamentId: tournament._id
          }
        });
      }
    } catch (error) {
      alert('Error creating tournament. Please try again.');
      console.error('Error in handleGenerateDraw:', error);
    }
  };
  
  const handlePlayerNameChange = (idx, value) => {
    setPlayerNames((prev) => {
      const updated = [...prev];
      updated[idx] = value;
      return updated;
    });
  };
  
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
          <BackArrow onClick={() => navigate('/fixture-type')} />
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
                        : uploadedFiles[sport]
                        ? 'bg-green-600/30 text-green-400 border border-green-500/50'
                        : 'bg-gray-800/60 text-gray-300 hover:bg-gray-700/60'
                    }`}
                  >
                    <img src={sportLogos[sport] || sportLogos['Others']} alt={sport} className="w-8 h-8 object-contain" />
                    <span className="hidden group-hover:inline transition-all duration-300">{sport.toUpperCase()}</span>
                    {uploadedFiles[sport] && (
                      <span className="hidden group-hover:inline text-xs mt-1 opacity-80 ml-2">✓ Uploaded</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Main Content */}
          <main className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="w-full max-w-6xl">
              {/* Page Header */}
              <div className="text-center mb-8">
                <h1 className="text-3xl lg:text-4xl font-bold uppercase mb-3 text-gray-400">Upload Your Players' Data</h1>
                <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-3">
                  {currentSport.toUpperCase()}
                </h2>
                <p className="text-lg lg:text-xl text-gray-300 max-w-3xl mx-auto">
                  Follow the steps, download the sample file, fill out player details, and upload it here.
                </p>
                {selectedSports.length > 1 && (
                  <p className="text-sm lg:text-base text-gray-400 mt-3">
                    Sport {currentSportIndex + 1} of {selectedSports.length}
                  </p>
                )}
              </div>

              {/* Main Form Card */}
              <div className="bg-black/60 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-700/50 p-8 lg:p-12 mb-8">
                {/* Excel File Upload Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mb-8">
                  {/* Download Sample Button */}
                  <div className="flex flex-col items-center text-center">
                    <button 
                      onClick={handleDownloadSample}
                      className="flex flex-col items-center justify-center w-full h-36 lg:h-40 bg-gray-800/60 rounded-xl hover:bg-gray-700/70 transition-all border border-gray-600 p-6"
                    >
                      <Download size={36} className="text-green-400 mb-4" />
                      <span className="text-lg">Download<br />Sample Excel File</span>
                    </button>
                  </div>
                  
                  {/* Format Info */}
                  <div className="flex flex-col items-center text-center">
                    <div className="w-full h-36 lg:h-40 bg-gray-800/60 rounded-xl border border-gray-600 p-6 flex flex-col justify-center items-center">
                      <p className="text-lg mb-4">Please Format Your Excel File According To The Provided Sample.</p>
                      <button 
                        onClick={handleViewSample}
                        className="text-green-400 text-lg hover:underline"
                      >
                        View Prepared Sample.xls
                      </button>
                    </div>
                  </div>
                  
                  {/* Upload Button */}
                  <div className="flex flex-col items-center text-center">
                    <label 
                      htmlFor="fileUpload"
                      className={`flex flex-col items-center justify-center w-full h-36 lg:h-40 rounded-xl border transition-all p-6 cursor-pointer
                        ${uploadedFiles[currentSport] 
                          ? 'bg-green-900/30 border-green-500 text-green-400' 
                          : 'bg-gray-800/60 border-gray-600 hover:bg-gray-700/70'}`}
                    >
                      {uploadedFiles[currentSport] ? (
                        <>
                          <CheckCircle size={36} className="text-green-400 mb-4" />
                          <span className="text-lg">File Uploaded:<br/>{uploadedFiles[currentSport]}</span>
                        </>
                      ) : (
                        <>
                          <Upload size={36} className="text-blue-400 mb-4" />
                          <span className="text-lg">Upload<br />Prepared Excel File</span>
                        </>
                      )}
                      <input 
                        id="fileUpload" 
                        type="file" 
                        accept=".xls,.xlsx,.csv" 
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>
                </div>
                {/* OR Divider */}
                <div className="flex items-center my-10">
                  <div className="flex-1 border-t border-gray-700"></div>
                  <div className="px-8 text-2xl font-bold text-gray-400">OR</div>
                  <div className="flex-1 border-t border-gray-700"></div>
                </div>
                {/* Manual Entry Section */}
                <div className="mb-10">
                  <button
                    onClick={() => setManualEntryOpen(!manualEntryOpen)}
                    className="w-full flex items-center justify-between px-8 py-5 bg-gray-800/60 rounded-lg hover:bg-gray-700/60 border border-gray-600"
                  >
                    <span className="text-xl font-semibold">Add Players' Name Manually</span>
                    <ChevronDown className={`transform transition-transform ${manualEntryOpen ? 'rotate-180' : ''}`} size={28} />
                  </button>
                  {manualEntryOpen && (
                    <div className="mt-6 p-8 bg-gray-800/40 rounded-lg border border-gray-700">
                      <div className="flex justify-between items-center mb-4">
                        <p className="text-gray-300 text-xl">Enter player or team names:</p>
                        <button
                          onClick={() => setPlayerNames(prev => [...prev, ''])}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Add Player
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {playerNames.map((name, idx) => (
                          <div key={idx} className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                              <label className="text-base font-medium text-gray-200 mb-1" htmlFor={`player-name-${idx}`}>
                                {`Player/Team ${idx + 1} Name`}
                              </label>
                              {idx >= participantCount && (
                                <button
                                  onClick={() => {
                                    setPlayerNames(prev => prev.filter((_, i) => i !== idx));
                                  }}
                                  className="text-red-400 hover:text-red-300 transition-colors"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                            <input
                              id={`player-name-${idx}`}
                              type="text"
                              className="w-full bg-white text-black placeholder-gray-700 rounded-lg border border-gray-600 p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                              placeholder={`Enter player/team ${idx + 1} name`}
                              value={name}
                              onChange={e => handlePlayerNameChange(idx, e.target.value)}
                              autoComplete="off"
                              style={{ backgroundColor: '#fff', color: '#000' }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {/* Seeding Options */}
                <div className="space-y-6 mb-10">
                  <div className="flex flex-col md:flex-row md:items-center md:gap-4 mb-4">
                    <span className="text-xl font-medium mb-2 md:mb-0">Do you want to add seeds?</span>
                    <ToggleSwitch value={useSeeds} onChange={setUseSeeds} leftLabel="No" rightLabel="Yes" />
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center md:gap-4">
                    <span className="text-xl font-medium mb-2 md:mb-0">Do you want to special seeding?</span>
                    <ToggleSwitch value={useSpecialSeeding} onChange={setUseSpecialSeeding} leftLabel="No" rightLabel="Yes" />
                  </div>
                </div>
              </div>
              {/* Generate Draw Button */}
              <div className="flex justify-center">
                <AnimatedButton
                  color="green"
                  onClick={handleGenerateDraw}
                  disabled={
                    !uploadedFiles[currentSport] && playerNames.filter(name => name.trim()).length < 2
                  }
                >
                  <span className="text-lg">{useSeeds || useSpecialSeeding ? 'NEXT' : 'GENERATE DRAW'}</span>
                </AnimatedButton>
              </div>
            </div>
          </main>
        </div>
        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}

export default UploadPlayers;
