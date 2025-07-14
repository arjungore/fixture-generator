import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Share2, Download } from 'lucide-react';
import Navbar from '../components/Navbar';
import ShareModal from '../components/ShareModal';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';

const DraggableParticipant = ({ participant, id, isDragging, justSwapped, showSeed }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: id,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <motion.div 
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`flex items-center gap-3 p-2 border-b last:border-b-0 border-gray-200 cursor-move 
        ${isDragging ? 'opacity-50 bg-gray-100' : 'hover:bg-gray-50'}`}
      initial={justSwapped ? { scale: 1.1, backgroundColor: '#4ade80' } : false}
      animate={{ 
        scale: 1, 
        backgroundColor: 'transparent',
        transition: { duration: 0.5 } 
      }}
    >
      <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
        <img 
          src={participant.avatar || '/default-avatar.png'} 
          alt="" 
          className="w-5 h-5"
        />
      </div>
      <span className="text-gray-800 flex-1 text-sm">{participant.name}</span>
      {showSeed && participant.seed && (
        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
          #{participant.seed}
        </span>
      )}
    </motion.div>
  );
};

const DroppableSlot = ({ children, id }) => {
  const { setNodeRef } = useDroppable({
    id: id,
  });

  return (
    <motion.div 
      ref={setNodeRef} 
      className="w-full"
      layout
    >
      {children}
    </motion.div>
  );
};

const MatchBox = ({ match, round, matchIndex, isWinnerBox = false, swappedParticipants }) => {
  const isFirstRound = round === 'round1';
  return (
    <motion.div 
      className="bg-black rounded-lg overflow-hidden w-[220px] shadow-lg"
      layout
    >
      <div className="bg-black px-3 py-2 text-white text-sm">
        {match.title}
      </div>
      <motion.div 
        className="bg-white rounded-b-lg"
        layout
      >
        {match.participants.map((participant, index) => {
          const participantId = `${round}-${matchIndex}-${index}`;
          const wasSwapped = swappedParticipants?.includes(participantId);
          
          return (
            <DroppableSlot key={participantId} id={participantId}>
              {!isWinnerBox && (
                <DraggableParticipant
                  participant={participant}
                  id={participantId}
                  isDragging={false}
                  justSwapped={wasSwapped}
                  showSeed={isFirstRound}
                />
              )}
              {isWinnerBox && (
                <div className="flex items-center gap-3 p-2 border-b last:border-b-0 border-gray-200">
                  <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                    <img 
                      src={participant.avatar || '/default-avatar.png'} 
                      alt="" 
                      className="w-5 h-5"
                    />
                  </div>
                  <span className="text-gray-800 flex-1 text-sm">{participant.name}</span>
                  {isFirstRound && participant.seed && (
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                      #{participant.seed}
                    </span>
                  )}
                </div>
              )}
            </DroppableSlot>
          );
        })}
      </motion.div>
    </motion.div>
  );
};

const SingleEliminationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const contentRef = useRef(null);
  const [activeDragId, setActiveDragId] = useState(null);
  const [swappedParticipants, setSwappedParticipants] = useState([]);
  const [matches, setMatches] = useState({});
  const [roundStructure, setRoundStructure] = useState([]);
  const [numberOfByes, setNumberOfByes] = useState(0);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    })
  );

  // Tournament details from location state or default values
  const {
    tournamentName = "Tournament Name",
    sport = "Sport",
    fixtureType = "Single Elimination",
    numberOfPlayers = "16",
    seeds = "No",
    players = []
  } = location.state || {};

  // Function to shuffle array (Fisher-Yates shuffle)
  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Function to calculate tournament structure
  const calculateTournamentStructure = (playerCount) => {
    if (playerCount < 2) return [];
    
    // Find next power of 2
    const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(playerCount)));
    
    const structure = [];
    let currentRoundSize = nextPowerOf2;
    let roundNumber = 1;
    
    while (currentRoundSize > 1) {
      let roundName;
      if (currentRoundSize === 2) {
        roundName = 'Finals';
      } else if (currentRoundSize === 4) {
        roundName = 'Semi Finals';
      } else if (currentRoundSize === 8) {
        roundName = 'Quarter Finals';
      } else if (currentRoundSize === 16) {
        roundName = 'Round of 16';
      } else if (currentRoundSize === 32) {
        roundName = 'Round of 32';
      } else if (currentRoundSize === 64) {
        roundName = 'Round of 64';
      } else {
        roundName = `Round ${roundNumber}`;
      }
      
      structure.push({
        key: `round${roundNumber}`,
        name: roundName,
        matches: currentRoundSize / 2
      });
      
      currentRoundSize = currentRoundSize / 2;
      roundNumber++;
    }
    
    return structure;
  };

  // Function to generate tournament bracket
  const generateBracket = (playersList) => {
    if (!playersList || playersList.length === 0) {
      return {};
    }

    // Calculate the actual number of active players
    const actualPlayerCount = playersList.length;
    
    // Separate seeded and unseeded players
    const seededPlayers = playersList.filter(p => p.seed && !p.isBye).sort((a, b) => a.seed - b.seed);
    const specialSeededPlayers = playersList.filter(p => p.specialSeed && !p.seed && !p.isBye);
    const unseededPlayers = playersList.filter(p => !p.seed && !p.specialSeed && !p.isBye);

    // Shuffle unseeded players to randomize their placement
    const shuffledUnseeded = shuffleArray(unseededPlayers);

    // Calculate tournament structure
    const structure = calculateTournamentStructure(actualPlayerCount);
    setRoundStructure(structure);

    // Calculate number of byes needed
    const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(actualPlayerCount)));
    const numByes = nextPowerOf2 - actualPlayerCount;
    setNumberOfByes(numByes);

    // Create array of all matches for the first round
    const totalFirstRoundMatches = nextPowerOf2 / 2;
    const firstRoundMatches = new Array(totalFirstRoundMatches);

    // Initialize matches array with empty matches
    for (let i = 0; i < totalFirstRoundMatches; i++) {
      firstRoundMatches[i] = {
        title: `Match ${i + 1}`,
        participants: [null, null],
        matchIndex: i
      };
    }

    // Function to get optimal seeding positions based on number of seeds
    const getSeedPositions = (numSeeds, totalMatches) => {
      const positions = [];
      const upperHalf = Math.floor(totalMatches / 2);

      // For 2 seeds: Place in opposite halves to meet in finals
      if (numSeeds >= 1) positions.push(0); // First seed in first match
      if (numSeeds >= 2) positions.push(totalMatches - 1); // Second seed in last match
      
      // For 3-4 seeds: Place to meet in semifinals
      if (numSeeds >= 3) positions.push(upperHalf); // Third seed in middle section
      if (numSeeds >= 4) positions.push(upperHalf - 1); // Fourth seed in middle section
      
      // For 5-8 seeds: Place to meet in quarter-finals
      if (numSeeds >= 5) positions.push(Math.floor(upperHalf / 2));
      if (numSeeds >= 6) positions.push(totalMatches - 1 - Math.floor(upperHalf / 2));
      if (numSeeds >= 7) positions.push(upperHalf + Math.floor(upperHalf / 2));
      if (numSeeds >= 8) positions.push(upperHalf - 1 - Math.floor(upperHalf / 2));
        
        return positions;
      };

    // STEP 1: Place BYEs first
    const byePositions = [];
    if (numByes > 0) {
      const upperHalf = Math.floor(totalFirstRoundMatches / 2);
      
      // First BYE → last match in Lower Half
      if (numByes >= 1) {
        byePositions.push(totalFirstRoundMatches - 1);
        firstRoundMatches[totalFirstRoundMatches - 1].participants[1] = { name: 'BYE', isBye: true };
      }

      // Second BYE → first match in Upper Half
      if (numByes >= 2) {
        byePositions.push(0);
        firstRoundMatches[0].participants[1] = { name: 'BYE', isBye: true };
      }

      // Third BYE → first match in Lower Half
      if (numByes >= 3) {
        byePositions.push(upperHalf);
        firstRoundMatches[upperHalf].participants[1] = { name: 'BYE', isBye: true };
      }

      // Fourth BYE → last match in Upper Half
      if (numByes >= 4) {
        byePositions.push(upperHalf - 1);
        firstRoundMatches[upperHalf - 1].participants[1] = { name: 'BYE', isBye: true };
      }

      // Place remaining byes in mirrored zigzag pattern
      let upperIndex = 1;
      let lowerIndex = upperHalf + 1;
      let isUpper = true;

      for (let i = 4; i < numByes; i++) {
        if (isUpper && upperIndex < upperHalf - 1) {
          byePositions.push(upperIndex);
          firstRoundMatches[upperIndex].participants[1] = { name: 'BYE', isBye: true };
          upperIndex++;
        } else if (!isUpper && lowerIndex < totalFirstRoundMatches - 1) {
          byePositions.push(lowerIndex);
          firstRoundMatches[lowerIndex].participants[1] = { name: 'BYE', isBye: true };
          lowerIndex++;
        }
        isUpper = !isUpper;
      }
    }

    // STEP 2: Place seeded players
    const seedPositions = getSeedPositions(seededPlayers.length, totalFirstRoundMatches);
    seededPlayers.forEach((player, idx) => {
      if (idx < seedPositions.length) {
        const matchIndex = seedPositions[idx];
        // Place seeded player in position 0 if position 1 has a BYE, otherwise in position 0
        firstRoundMatches[matchIndex].participants[0] = player;
      }
    });

    // STEP 3: Place remaining players (special seeded + unseeded)
    const remainingPlayers = [...specialSeededPlayers, ...shuffledUnseeded];
    let remainingPlayerIndex = 0;

    // Fill remaining positions in matches
    for (let i = 0; i < totalFirstRoundMatches; i++) {
      const match = firstRoundMatches[i];
      
      // Fill position 0 if empty
      if (match.participants[0] === null) {
        if (remainingPlayerIndex < remainingPlayers.length) {
          match.participants[0] = remainingPlayers[remainingPlayerIndex++];
        } else {
          match.participants[0] = { name: 'TBD', isBye: false };
        }
      }
      
      // Fill position 1 if empty (not a BYE)
      if (match.participants[1] === null) {
        if (remainingPlayerIndex < remainingPlayers.length) {
          match.participants[1] = remainingPlayers[remainingPlayerIndex++];
        } else {
          match.participants[1] = { name: 'TBD', isBye: false };
        }
      }
    }

    // Verify no match has two BYEs and no null participants
    for (let match of firstRoundMatches) {
      const byeCount = match.participants.filter(p => p?.isBye).length;
      if (byeCount > 1) {
        console.error('Invalid bracket: Match found with two BYEs');
      }
      // Ensure no null participants
      if (!match.participants[0]) match.participants[0] = { name: 'TBD', isBye: false };
      if (!match.participants[1]) match.participants[1] = { name: 'TBD', isBye: false };
    }

    // Generate bracket based on structure
    const bracket = {};
    
    structure.forEach((round, roundIndex) => {
      if (roundIndex === 0) {
        // First round - use our prepared matches
        bracket[round.key] = firstRoundMatches;
      } else {
        // Subsequent rounds - winners from previous round
        const previousRoundKey = structure[roundIndex - 1].key;
        const previousMatches = bracket[previousRoundKey];
        const roundMatches = [];
        
        for (let i = 0; i < previousMatches.length; i += 2) {
          const matchNumber = Math.floor(i / 2) + 1;
          let totalPreviousMatches = 0;
          
          // Calculate total matches from all previous rounds
          for (let j = 0; j < roundIndex; j++) {
            totalPreviousMatches += structure[j].matches;
          }
          
          const globalMatchNumber = totalPreviousMatches + matchNumber;

          // Check if either match had a BYE
          const match1 = previousMatches[i];
          const match2 = previousMatches[i + 1];

          // Function to determine the winner text for a match
          const getWinnerText = (match, matchNumber) => {
            // If it's from round 1 and has a BYE, return the non-BYE player
            if (roundIndex === 1 && match.participants.some(p => p.isBye)) {
              const winner = match.participants.find(p => !p.isBye);
              return winner ? winner : { name: `Winner of match ${matchNumber}`, isBye: false };
            }
            // Otherwise return the standard "Winner of match X" text
            return { name: `Winner of match ${match.title.split(' ')[1]}`, isBye: false };
          };

          const participant1 = getWinnerText(match1, match1.title.split(' ')[1]);
          const participant2 = getWinnerText(match2, match2.title.split(' ')[1]);
          
          roundMatches.push({
            title: `Match ${globalMatchNumber}`,
            participants: [participant1, participant2]
          });
        }
        
        bracket[round.key] = roundMatches;
      }
    });

    return bracket;
  };

  // Initialize bracket when component mounts or players change
  useEffect(() => {
    const bracket = generateBracket(players);
    setMatches(bracket);
  }, [players]);

  const handleDragStart = (event) => {
    const { active } = event;
    setActiveDragId(active.id);
    setSwappedParticipants([]);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const [activeRound, activeMatch, activeIndex] = active.id.split('-');
      const [overRound, overMatch, overIndex] = over.id.split('-');
      
      // Only allow swapping within the same round
      if (activeRound === overRound) {
        const newMatches = { ...matches };
        const temp = newMatches[activeRound][parseInt(activeMatch)].participants[parseInt(activeIndex)];
        newMatches[activeRound][parseInt(activeMatch)].participants[parseInt(activeIndex)] = 
          newMatches[overRound][parseInt(overMatch)].participants[parseInt(overIndex)];
        newMatches[overRound][parseInt(overMatch)].participants[parseInt(overIndex)] = temp;
        
        setMatches(newMatches);
        // Set the swapped participants for animation
        setSwappedParticipants([active.id, over.id]);
        
        // Clear the swapped participants after animation
        setTimeout(() => {
          setSwappedParticipants([]);
        }, 500);
      }
    }
    
    setActiveDragId(null);
  };

  const handleShareClick = () => {
    setIsShareModalOpen(true);
  };

  const handleDownloadPDF = async () => {
    if (!contentRef.current) return;

    try {
      const canvas = await html2canvas(contentRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight);
      
      pdf.save(`${tournamentName}-${fixtureType}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  // Calculate dynamic heights and spacing
  const getColumnHeight = () => {
    const firstRoundMatches = matches[roundStructure[0]?.key] || [];
    return firstRoundMatches.length * 150;
  };

  const getMatchHeight = (roundIndex) => {
    const baseHeight = 150;
    return baseHeight * Math.pow(2, roundIndex);
  };

  const getConnectorHeight = (roundIndex) => {
    return getMatchHeight(roundIndex) / 2;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div ref={contentRef} className="pt-20">
          {/* Tournament Info Section */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm text-gray-600">Tournament Name:</label>
                <div className="font-medium">{tournamentName}</div>
              </div>
              <div>
                <label className="text-sm text-gray-600">Sport:</label>
                <div className="font-medium">{sport}</div>
              </div>
              <div>
                <label className="text-sm text-gray-600">Fixture Type:</label>
                <div className="font-medium">{fixtureType}</div>
              </div>
              <div>
                <label className="text-sm text-gray-600">Number of Players:</label>
                <div className="font-medium">{players.length}</div>
              </div>
              <div>
                <label className="text-sm text-gray-600">Seeds:</label>
                <div className="font-medium">{players.some(p => p.seed) ? 'Yes' : 'No'}</div>
              </div>
            </div>

            {/* Share and Download Buttons */}
            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={handleShareClick}
                className="bg-gradient-to-r from-green-400 to-green-600 text-white px-6 py-2.5 rounded-md hover:from-green-500 hover:to-green-700 transition-all duration-200 flex items-center gap-2 shadow-md"
              >
                <Share2 className="w-5 h-5" />
                Share
              </button>
              <button
                onClick={handleDownloadPDF}
                className="bg-gradient-to-r from-blue-400 to-blue-600 text-white px-6 py-2.5 rounded-md hover:from-blue-500 hover:to-blue-700 transition-all duration-200 flex items-center gap-2 shadow-md"
              >
                <Download className="w-5 h-5" />
                Download PDF
              </button>
            </div>
          </div>

          {/* Tournament Statistics - Moved above fixtures */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4">Tournament Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{players.length}</div>
                <div className="text-sm text-gray-600">Total Players</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{roundStructure.length}</div>
                <div className="text-sm text-gray-600">Total Rounds</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {roundStructure.reduce((sum, round) => sum + round.matches, 0)}
                </div>
                <div className="text-sm text-gray-600">Total Matches</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {players.filter(p => p.seed).length}
                </div>
                <div className="text-sm text-gray-600">Seeded Players</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {numberOfByes}
                </div>
                <div className="text-sm text-gray-600">Total Byes</div>
              </div>
            </div>
          </div>

          {/* Fixtures Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">FIXTURES : {fixtureType}</h2>
            <div className="text-sm text-gray-600">
              Drag and drop participants to swap their positions within the same round
            </div>
          </div>

          {/* Fixtures Bracket */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            {/* Fixed width container */}
            <div className="rounded-2xl shadow-md" style={{ 
              background: 'linear-gradient(90deg, #e6efdb 0%, #f4f7f2 100%)',
              width: '1200px', // Fixed width for 4 rounds (4 * 300px)
              maxWidth: '100%',
              margin: '0 auto'
            }}>
              {/* Scrollable content container */}
              <div className="overflow-x-auto" style={{
                width: '100%'
              }}>
                {/* Round Headers */}
                <div className="sticky top-0 grid gap-8 mb-8 rounded-t-2xl z-10" style={{ 
                  gridTemplateColumns: `repeat(${roundStructure.length}, minmax(280px, 1fr))`,
                  background: '#95C11F',
                  minWidth: roundStructure.length > 4 ? `${roundStructure.length * 300}px` : '100%'
                }}>
                  {roundStructure.map((round, index) => (
                    <div key={index} className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">
                      {round.name}
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-between items-start gap-8 p-8 relative" style={{
                  minWidth: roundStructure.length > 4 ? `${roundStructure.length * 300}px` : '100%'
                }}>
                  {roundStructure.map((round, roundIndex) => {
                    const isLastRound = roundIndex === roundStructure.length - 1;
                    const columnHeight = getColumnHeight();
                    const matchHeight = getMatchHeight(roundIndex);
                    const connectorHeight = getConnectorHeight(roundIndex);
                    
                    return (
                      <div 
                        key={round.key}
                        className={`relative flex-1 flex flex-col items-center ${
                          roundIndex === 0 ? 'bg-white/80 rounded-l-2xl' : 'bg-[#f4f7f2]'
                        } ${!isLastRound ? 'border-r-2 border-gray-200' : ''}`}
                        style={{ 
                          height: `${columnHeight}px`,
                          minWidth: '280px',
                          maxWidth: '300px'
                        }}
                      >
                        <div className="flex flex-col w-full" style={{ height: `${columnHeight}px` }}>
                          <AnimatePresence>
                            {matches[round.key]?.map((match, index) => (
                              <div 
                                key={index} 
                                className="flex justify-center items-center relative"
                                style={{ height: `${matchHeight}px` }}
                              >
                                <div className="relative">
                                  {/* Connecting lines for non-first rounds */}
                                  {roundIndex > 0 && (
                                    <>
                                      <div className="absolute left-[-40px] w-[40px]" style={{
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        height: `${connectorHeight}px`,
                                        borderTop: '2px solid #95C11F',
                                        borderBottom: '2px solid #95C11F',
                                        borderLeft: '2px solid #95C11F'
                                      }} />
                                      <div className="absolute left-[-40px] w-[2px] bg-[#95C11F]" style={{
                                        top: `-${connectorHeight / 2}px`,
                                        height: `${connectorHeight / 2}px`
                                      }} />
                                      <div className="absolute left-[-40px] w-[2px] bg-[#95C11F]" style={{
                                        bottom: `-${connectorHeight / 2}px`,
                                        height: `${connectorHeight / 2}px`
                                      }} />
                                    </>
                                  )}
                                  <MatchBox
                                    match={match}
                                    round={round.key}
                                    matchIndex={index}
                                    swappedParticipants={swappedParticipants}
                                    isWinnerBox={isLastRound}
                                  />
                                </div>
                              </div>
                            ))}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Scroll indicators */}
              {roundStructure.length > 4 && (
                <div className="absolute right-4 bottom-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm backdrop-blur-sm">
                  Scroll to see more rounds →
                </div>
              )}
            </div>

            <DragOverlay>
              {activeDragId ? (
                <div className="bg-white shadow-lg rounded-lg p-2 opacity-90">
                  {(() => {
                    const [round, matchIndex, participantIndex] = activeDragId.split('-');
                    const participant = matches[round]?.[parseInt(matchIndex)]?.participants[parseInt(participantIndex)];
                    return participant ? (
                      <DraggableParticipant
                        participant={participant}
                        id={activeDragId}
                        isDragging={true}
                      />
                    ) : null;
                  })()}
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>

          {/* Confirm Fixture Button */}
          <div className="flex justify-end mt-8">
            <button
              className="px-8 py-3 bg-[#95C11F] text-white rounded-lg font-semibold hover:bg-[#86ae1b] transition-colors"
              onClick={() => {
                // Convert matches data to final fixtures format
                const allMatches = [];
                let matchId = 1;
                
                roundStructure.forEach((round) => {
                  matches[round.key]?.forEach((match, i) => {
                    allMatches.push({
                      id: matchId,
                      team1: match.participants[0].name,
                      team2: match.participants[1].name,
                      date: new Date(Date.now() + ((matchId - 1) * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
                      time: '14:00',
                      result: 'TBD',
                      round: round.name
                    });
                    matchId++;
                  });
                });

                // Navigate to single elimination finals page with the tournament data
                navigate('/single-elimination-finals', {
                  state: {
                    tournamentName,
                    currentSport: sport,
                    matches: allMatches
                  }
                });
              }}
            >
              CONFIRM FIXTURE
            </button>
          </div>
        </div>
      </div>
      {isShareModalOpen && (
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
        />
      )}
    </div>
  );
};

export default SingleEliminationPage;