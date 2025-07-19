import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Share2, Download, Trophy, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import ShareModal from '../components/ShareModal';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { tournamentAPI } from '../utils/api';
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
  // Don't make BYE entries draggable
  if (participant.isBye) {
    return (
      <div className="flex items-center gap-3 p-2 border-b last:border-b-0 border-gray-200 bg-gray-50">
        <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-400">
          -
        </div>
        <span className="text-gray-400 flex-1 text-sm">{participant.name}</span>
      </div>
    );
  }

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
      <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-700">
        {participant.originalIndex !== undefined ? participant.originalIndex + 1 : ''}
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

const DroppableSlot = ({ children, id, isByePosition }) => {
  const { setNodeRef } = useDroppable({
    id: id,
    // Disable dropping if this is a BYE position
    disabled: isByePosition
  });

  return (
    <motion.div 
      ref={setNodeRef} 
      className={`w-full ${isByePosition ? 'cursor-not-allowed' : ''}`}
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
          const isByePosition = participant.isBye;
          const participantKey = participant._id || participant.name || `${round}-${matchIndex}-${index}`;
          
          return (
            <DroppableSlot 
              key={participantKey}
              id={participantId}
              isByePosition={isByePosition}
            >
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
                  <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-700">
                    {participant.originalIndex !== undefined ? participant.originalIndex + 1 : ''}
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
  const params = useParams();
  const navigate = useNavigate();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const contentRef = useRef(null);
  const [activeDragId, setActiveDragId] = useState(null);
  const [swappedParticipants, setSwappedParticipants] = useState([]);
  const [matches, setMatches] = useState({});
  const [roundStructure, setRoundStructure] = useState([]);
  const [numberOfByes, setNumberOfByes] = useState(0);
  const [tournamentPlayers, setTournamentPlayers] = useState([]);
  const [loadingPlayers, setLoadingPlayers] = useState(false);
  const [tournamentId, setTournamentId] = useState(location.state?.tournamentId || params.tournamentId || localStorage.getItem('tournamentId') || null);

  // Force tournamentId into localStorage immediately if it exists
  if (tournamentId) {
    localStorage.setItem('tournamentId', tournamentId);
  }

  useEffect(() => {
    if (tournamentId) {
      localStorage.setItem('tournamentId', tournamentId);
    }
  }, [tournamentId]);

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
    players = [],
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

  // Map round names to structure keys
  function getRoundKeyFromName(structure, roundName) {
    const lower = roundName.toLowerCase();
    for (const round of structure) {
      if (
        (lower === 'finals' && round.name.toLowerCase().includes('finals')) ||
        (lower === 'semifinals' && round.name.toLowerCase().includes('semi')) ||
        (lower === 'quarterfinals' && round.name.toLowerCase().includes('quarter')) ||
        (lower === 'ro16' && round.name.toLowerCase().includes('16')) ||
        (lower === 'ro32' && round.name.toLowerCase().includes('32')) ||
        (lower === 'ro64' && round.name.toLowerCase().includes('64')) ||
        (lower === 'ro128' && round.name.toLowerCase().includes('128'))
      ) {
        return round.key;
      }
    }
    return null;
  }

  const generateBracket = (playersList) => {
    try {
      if (!playersList || playersList.length === 0) {
        return {};
      }

      // Calculate the actual number of active players
      const actualPlayerCount = playersList.length;
      
      // Separate seeded and unseeded players with safety checks
      const seededPlayers = playersList.filter(p => p && p.seed && !p.isBye).sort((a, b) => a.seed - b.seed);
      console.log('Initial players list:', playersList); // Debug log
      console.log('Filtered seeded players:', seededPlayers); // Debug log
      const specialSeededPlayers = playersList.filter(p => p && p.specialSeed && !p.seed && !p.isBye);
      const unseededPlayers = playersList.filter(p => p && !p.seed && !p.specialSeed && !p.isBye);

      // Shuffle unseeded players to randomize their placement
      const shuffledUnseeded = shuffleArray(unseededPlayers);

      // Calculate tournament structure
      const structure = calculateTournamentStructure(actualPlayerCount);
      setRoundStructure(structure);

      // Calculate number of byes needed
      const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(actualPlayerCount)));
      const numByes = nextPowerOf2 - actualPlayerCount;
      setNumberOfByes(numByes);

      // Initialize bracket object
      const bracket = {};

      // Create all rounds first
      structure.forEach((round, roundIndex) => {
        const roundMatches = [];
        for (let i = 0; i < round.matches; i++) {
          let totalPreviousMatches = 0;
          for (let j = 0; j < roundIndex; j++) {
            totalPreviousMatches += structure[j].matches;
          }
          const globalMatchNumber = totalPreviousMatches + i + 1;
          
          roundMatches.push({
            title: `Match ${globalMatchNumber}`,
            participants: [
              { name: `TBD`, isBye: false },
              { name: `TBD`, isBye: false }
            ]
          });
        }
        bracket[round.key] = roundMatches;
      });

      // Function to place special seeded players in their target rounds
      const placeSpecialSeededPlayers = () => {
        specialSeededPlayers.forEach(player => {
          if (!player.specialSeedRound) return;
          
          const targetRoundKey = getRoundKeyFromSpecialSeedRound(structure, player.specialSeedRound);
          if (targetRoundKey && bracket[targetRoundKey]) {
            // Find an empty slot in the target round
            const targetRound = bracket[targetRoundKey];
            for (let i = 0; i < targetRound.length; i++) {
              const match = targetRound[i];
              for (let j = 0; j < match.participants.length; j++) {
                if (match.participants[j].name === 'TBD') {
                  match.participants[j] = { ...player, isBye: false };
                  console.log(`Placed ${player.name} in ${player.specialSeedRound} - Match ${i + 1}, Slot ${j + 1}`);
                  return; // Move to next special seeded player
                }
              }
            }
          }
        });
      };

      // Function to get round key from special seed round name
      const getRoundKeyFromSpecialSeedRound = (structure, roundName) => {
        if (!roundName || !structure) return null;
        const lower = roundName.toLowerCase();
        
        for (const round of structure) {
          if (!round || !round.name) continue;
          const roundLower = round.name.toLowerCase();
          if (
            (lower === 'finals' && roundLower.includes('finals')) ||
            (lower === 'semifinals' && roundLower.includes('semi')) ||
            (lower === 'quarterfinals' && roundLower.includes('quarter')) ||
            (lower === 'ro16' && roundLower.includes('16')) ||
            (lower === 'ro32' && roundLower.includes('32')) ||
            (lower === 'ro64' && roundLower.includes('64')) ||
            (lower === 'ro128' && roundLower.includes('128'))
          ) {
            return round.key;
          }
        }
        return null;
      };

      // Only populate first round with regular players (seeded + unseeded)
      if (structure.length > 0 && bracket[structure[0].key]) {
        const firstRound = bracket[structure[0].key];
        const totalFirstRoundMatches = firstRound.length;
        
        // Reset first round participants
        firstRound.forEach(match => {
          if (match && match.participants) {
            match.participants = [null, null];
          }
        });

        // Function to get correct seeding positions following single elimination logic
        const getSeedPositions = (numSeeds, totalMatches) => {
          const positions = [];
          const totalSlots = totalMatches * 2; // Total participant slots
          const upperHalf = Math.floor(totalSlots / 2);
          const lowerHalf = totalSlots - upperHalf;

          // Seeding logic:
          // 1st seed: first match in upper half (position 0)
          // 2nd seed: last match in lower half (position totalSlots - 1)
          // 3rd seed: last match in upper half (position upperHalf - 1)
          // 4th seed: first match in lower half (position upperHalf)
          // Continue this alternating pattern

          for (let i = 0; i < numSeeds; i++) {
            if (i === 0) {
              positions.push(0); // 1st seed: first match upper half
            } else if (i === 1) {
              positions.push(totalSlots - 1); // 2nd seed: last match lower half
            } else if (i === 2) {
              positions.push(upperHalf - 1); // 3rd seed: last match upper half
            } else if (i === 3) {
              positions.push(upperHalf); // 4th seed: first match lower half
            } else {
              // For additional seeds, continue the pattern
              if (i % 4 === 0) {
                // 5th, 9th, etc.: early positions in upper half
                const offset = Math.floor(i / 4);
                positions.push(offset);
              } else if (i % 4 === 1) {
                // 6th, 10th, etc.: late positions in lower half
                const offset = Math.floor(i / 4);
                positions.push(totalSlots - 1 - offset);
              } else if (i % 4 === 2) {
                // 7th, 11th, etc.: late positions in upper half
                const offset = Math.floor(i / 4);
                positions.push(upperHalf - 1 - offset);
              } else {
                // 8th, 12th, etc.: early positions in lower half
                const offset = Math.floor(i / 4);
                positions.push(upperHalf + offset);
              }
            }
          }
          
          return positions;
        };

        // Function to get BYE positions following the specified pattern
        const getByePositions = (numByes, totalMatches) => {
          const positions = [];
          const totalSlots = totalMatches * 2;
          const upperHalf = Math.floor(totalSlots / 2);

          // BYE placement pattern:
          // 1st BYE: Last match in lower half
          // 2nd BYE: First match in upper half
          // 3rd BYE: First match in lower half
          // 4th BYE: Last match in upper half
          // Continue this alternating pattern...

          for (let i = 0; i < numByes; i++) {
            const group = Math.floor(i / 4); // Which group of 4 we're in
            const positionInGroup = i % 4; // Position within the group of 4

            if (positionInGroup === 0) {
              // 1st, 5th, 9th, etc.: Last match in lower half
              const offset = group;
              positions.push(totalSlots - 1 - offset);
            } else if (positionInGroup === 1) {
              // 2nd, 6th, 10th, etc.: First match in upper half
              const offset = group;
              positions.push(0 + offset);
            } else if (positionInGroup === 2) {
              // 3rd, 7th, 11th, etc.: First match in lower half
              const offset = group;
              positions.push(upperHalf + offset);
            } else if (positionInGroup === 3) {
              // 4th, 8th, 12th, etc.: Last match in upper half
              const offset = group;
              positions.push(upperHalf - 1 - offset);
            }
          }

          console.log('BYE positions calculated:', positions); // Debug log
          return positions;
        };

        // Place seeded players first
        if (seededPlayers.length > 0) {
          console.log('Seeded players:', seededPlayers); // Debug log
          const seedPositions = getSeedPositions(seededPlayers.length, totalFirstRoundMatches);
          console.log('Seed positions:', seedPositions); // Debug log
          seededPlayers.forEach((player, index) => {
            if (index < seedPositions.length) {
              const position = seedPositions[index];
              const matchIndex = Math.floor(position / 2);
              const participantIndex = position % 2;
              console.log(`Placing seed ${player.seed} (${player.name}) at match ${matchIndex}, position ${participantIndex}`); // Debug log
              
              if (firstRound[matchIndex] && firstRound[matchIndex].participants) {
                firstRound[matchIndex].participants[participantIndex] = { ...player, isBye: false };
              }
            }
          });
        }

        // Track occupied positions to avoid placing BYEs where seeds are
        const occupiedPositions = new Set();
        firstRound.forEach((match, matchIndex) => {
          match.participants.forEach((participant, participantIndex) => {
            if (participant) {
              occupiedPositions.add(matchIndex * 2 + participantIndex);
            }
          });
        });

        // Place BYEs following the pattern but skipping positions with seeds
        if (numByes > 0) {
          console.log('Number of BYEs to place:', numByes); // Debug log
          let byesPlaced = 0;
          const allByePositions = getByePositions(numByes * 3, totalFirstRoundMatches); // Get extra positions to account for conflicts
          
          for (const position of allByePositions) {
            if (byesPlaced >= numByes) break;
            
            const matchIndex = Math.floor(position / 2);
            const participantIndex = position % 2;
            
            // Check if this position is occupied
            if (occupiedPositions.has(position)) {
              console.log(`Position ${position} (match ${matchIndex}, slot ${participantIndex}) is occupied, skipping`);
              continue;
            }
            
            // Check if the other position in this match already has a BYE
            const otherParticipantIndex = participantIndex === 0 ? 1 : 0;
            const otherPosition = matchIndex * 2 + otherParticipantIndex;
            const otherParticipant = firstRound[matchIndex]?.participants[otherParticipantIndex];
            
            if (otherParticipant && otherParticipant.isBye) {
              console.log(`Match ${matchIndex} already has a BYE, skipping position ${position}`);
              continue;
            }
            
            console.log(`Placing BYE ${byesPlaced + 1} at match ${matchIndex}, position ${participantIndex}`); // Debug log
            
            if (firstRound[matchIndex] && firstRound[matchIndex].participants) {
              firstRound[matchIndex].participants[participantIndex] = { name: 'BYE', isBye: true };
              occupiedPositions.add(position); // Mark this position as occupied
              byesPlaced++;
              
              // Get the opponent in this match
              const opponent = firstRound[matchIndex].participants[otherParticipantIndex];
              
              // If we already have an opponent, they automatically advance to the next round
              if (opponent && !opponent.isBye) {
                console.log(`Player ${opponent.name} gets a BYE and advances to next round`);
                // Find the corresponding match in the next round
                const nextRoundKey = structure[1]?.key;
                if (nextRoundKey && bracket[nextRoundKey]) {
                  const nextRoundMatchIndex = Math.floor(matchIndex / 2);
                  const nextRoundParticipantIndex = matchIndex % 2;
                  
                  // Place the advancing player in the next round
                  if (bracket[nextRoundKey][nextRoundMatchIndex]) {
                    bracket[nextRoundKey][nextRoundMatchIndex].participants[nextRoundParticipantIndex] = {
                      ...opponent,
                      isBye: false,
                      advanced: true,
                      fromMatch: firstRound[matchIndex].title
                    };
                  }
                }
              }
            }
          }
          
          console.log(`Successfully placed ${byesPlaced} BYEs out of ${numByes} needed`);
        }

        // Fill remaining slots with unseeded players (no TBD in first round)
        let unseededIndex = 0;
        for (let i = 0; i < totalFirstRoundMatches; i++) {
          if (!firstRound[i] || !firstRound[i].participants) continue;
          for (let j = 0; j < 2; j++) {
            if (!firstRound[i].participants[j] && unseededIndex < shuffledUnseeded.length) {
              firstRound[i].participants[j] = { ...shuffledUnseeded[unseededIndex], isBye: false };
              unseededIndex++;
            }
          }
        }

        // Ensure no empty slots remain - fill with placeholder if needed
        for (let i = 0; i < totalFirstRoundMatches; i++) {
          if (!firstRound[i] || !firstRound[i].participants) continue;
          for (let j = 0; j < 2; j++) {
            if (!firstRound[i].participants[j]) {
              // This should not happen in a proper single elimination, but as a safeguard
              firstRound[i].participants[j] = { name: 'BYE', isBye: true };
            }
          }
        }
      }

      // Place special seeded players in their target rounds
      placeSpecialSeededPlayers();

      // Update later rounds to show "Winner of Match X" for non-special seeded slots
      structure.forEach((round, roundIndex) => {
        if (roundIndex > 0 && bracket[round.key] && bracket[structure[roundIndex - 1].key]) {
          const currentRound = bracket[round.key];
          const previousRound = bracket[structure[roundIndex - 1].key];
          
          currentRound.forEach((match, matchIndex) => {
            if (!match || !match.participants) return;
            match.participants.forEach((participant, participantIndex) => {
              // Only update if it's still TBD (not a special seeded player)
              if (participant && participant.name === 'TBD') {
                const previousMatchIndex1 = matchIndex * 2;
                const previousMatchIndex2 = matchIndex * 2 + 1;
                
                if (participantIndex === 0 && previousRound[previousMatchIndex1]) {
                  match.participants[participantIndex] = { 
                    name: `Winner of ${previousRound[previousMatchIndex1].title}`, 
                    isBye: false 
                  };
                } else if (participantIndex === 1 && previousRound[previousMatchIndex2]) {
                  match.participants[participantIndex] = { 
                    name: `Winner of ${previousRound[previousMatchIndex2].title}`, 
                    isBye: false 
                  };
                }
              }
            });
          });
        }
      });

      return bracket;
    } catch (error) {
      console.error('Error generating bracket:', error);
      return {};
    }
  };

  // Load players from database when component mounts
  useEffect(() => {
    const loadPlayersFromDatabase = async () => {
      try {
        if (tournamentId) {
          setLoadingPlayers(true);
          try {
            const response = await tournamentAPI.getPlayers(tournamentId);
            if (response && response.players && response.players.length > 0) {
              setTournamentPlayers(response.players);
            } else {
              setTournamentPlayers(players || []);
            }
          } catch (error) {
            console.error('Error loading players from database:', error);
            setTournamentPlayers(players || []);
          }
          setLoadingPlayers(false);
        } else {
          setTournamentPlayers(players || []);
        }
      } catch (error) {
        console.error('Error in loadPlayersFromDatabase:', error);
        setTournamentPlayers(players || []);
        setLoadingPlayers(false);
      }
    };

    loadPlayersFromDatabase();
  }, [tournamentId, players]);

  // Initialize bracket when players are loaded
  useEffect(() => {
    try {
      const playersToUse = (tournamentPlayers && tournamentPlayers.length > 0) ? tournamentPlayers : (players || []);
      const bracket = generateBracket(playersToUse);
      setMatches(bracket || {});
    } catch (error) {
      console.error('Error generating bracket:', error);
      setMatches({});
    }
    // eslint-disable-next-line
  }, [tournamentPlayers, players]);

  const handleDragStart = (event) => {
    const { active } = event;
    const [round, matchIndex, participantIndex] = active.id.split('-');
    const participant = matches[round]?.[parseInt(matchIndex)]?.participants[parseInt(participantIndex)];
    
    // Prevent dragging if participant is BYE
    if (participant?.isBye) {
      event.preventDefault();
      return;
    }
    
    setActiveDragId(active.id);
    setSwappedParticipants([]);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const [activeRound, activeMatch, activeIndex] = active.id.split('-');
      const [overRound, overMatch, overIndex] = over.id.split('-');
      
      // Get participants involved in the swap
      const activeParticipant = matches[activeRound][parseInt(activeMatch)].participants[parseInt(activeIndex)];
      const overParticipant = matches[overRound][parseInt(overMatch)].participants[parseInt(overIndex)];
      
      // Only allow swapping within the same round and prevent swapping with BYE positions
      if (activeRound === overRound && !activeParticipant.isBye && !overParticipant.isBye) {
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

  // Show loading state if players are being loaded from database
  if (loadingPlayers) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold mb-4">Loading tournament players...</div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  // Use database players if available, otherwise fall back to passed players
  const playersToDisplay = tournamentPlayers.length > 0 ? tournamentPlayers : players;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div ref={contentRef} className="pt-20">
          {/* Tournament Info Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1/3 h-full opacity-5">
              <Trophy size={300} className="transform rotate-12" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Tournament Name</label>
                <div className="text-xl font-bold text-gray-800">{tournamentName}</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Sport</label>
                <div className="text-xl font-bold text-gray-800">{sport}</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Fixture Type</label>
                <div className="text-xl font-bold text-gray-800">{fixtureType}</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Number of Players</label>
                <div className="text-xl font-bold text-gray-800">{playersToDisplay.length}</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Seeds</label>
                <div className="text-xl font-bold text-gray-800">{playersToDisplay.some(p => p.seed) ? 'Yes' : 'No'}</div>
              </div>
            </div>

            {/* Share and Download Buttons */}
            <div className="flex justify-end gap-4 mt-8">
              <button
                onClick={handleShareClick}
                className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#95C11F] text-[#95C11F] rounded-xl font-semibold hover:bg-[#95C11F] hover:text-white transition-all duration-300 shadow-sm hover:shadow-md"
              >
                <Share2 className="w-5 h-5" />
                Share
              </button>
              <button
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 px-6 py-3 bg-[#95C11F] text-white rounded-xl font-semibold hover:bg-[#86ae1b] transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <Download className="w-5 h-5" />
                Download PDF
              </button>
            </div>
          </div>

          {/* Tournament Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-12">
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">{players.length}</div>
              <div className="text-sm font-medium text-gray-600">Total Players</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">{roundStructure.length}</div>
              <div className="text-sm font-medium text-gray-600">Total Rounds</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">
                {roundStructure.reduce((sum, round) => sum + round.matches, 0)}
              </div>
              <div className="text-sm font-medium text-gray-600">Total Matches</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">
                {players.filter(p => p.seed).length}
              </div>
              <div className="text-sm font-medium text-gray-600">Seeded Players</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">{numberOfByes}</div>
              <div className="text-sm font-medium text-gray-600">Total Byes</div>
            </div>
          </div>

          {/* Fixtures Header */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Trophy size={32} className="text-[#95C11F]" />
              Tournament Bracket
            </h2>
            <div className="text-sm text-gray-600 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100">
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
            <div className="rounded-2xl shadow-xl bg-white border border-gray-100" style={{ 
              width: '1200px',
              maxWidth: '100%',
              margin: '0 auto'
            }}>
              {/* Scrollable content container */}
              <div className="overflow-x-auto" style={{
                width: '100%'
              }}>
                {/* Round Headers */}
                <div className="sticky top-0 grid gap-8 mb-8 z-10" style={{ 
                  gridTemplateColumns: `repeat(${roundStructure.length}, minmax(280px, 1fr))`,
                  background: 'linear-gradient(to right, #95C11F, #86ae1b)',
                  borderTopLeftRadius: '1rem',
                  borderTopRightRadius: '1rem',
                  minWidth: roundStructure.length > 4 ? `${roundStructure.length * 300}px` : '100%'
                }}>
                  {roundStructure.map((round, index) => (
                    <div key={round.key || index} className="text-white py-4 px-6 text-center font-semibold text-lg">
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
                          roundIndex % 2 === 0 
                          ? 'bg-gray-50/80' 
                          : 'bg-white'
                        } ${!isLastRound ? 'border-r border-gray-100' : ''} ${
                          roundIndex === 0 ? 'rounded-l-2xl' : ''
                        }`}
                        style={{ 
                          height: `${columnHeight}px`,
                          minWidth: '280px',
                          maxWidth: '300px',
                          background: roundIndex % 2 === 0 
                            ? 'linear-gradient(to bottom, rgba(243, 244, 246, 0.8), rgba(249, 250, 251, 0.8))'
                            : 'linear-gradient(to bottom, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0.95))'
                        }}
                      >
                        <div className="flex flex-col w-full" style={{ height: `${columnHeight}px` }}>
                          <AnimatePresence>
                            {matches[round.key]?.map((match, index) => (
                              <div 
                                key={match.id || `${round.key}-match-${index}`}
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
                <div className="absolute right-4 bottom-4 bg-[#95C11F] text-white px-4 py-2 rounded-full text-sm shadow-lg transform hover:scale-105 transition-all duration-300 flex items-center gap-2">
                  <span>Scroll for more</span>
                  <ChevronRight size={16} />
                </div>
              )}
            </div>

            <DragOverlay>
              {activeDragId ? (
                <div className="bg-white shadow-xl rounded-xl p-2 opacity-90 border border-[#95C11F]">
                  {(() => {
                    const [round, matchIndex, participantIndex] = activeDragId.split('-');
                    const participant = matches[round]?.[parseInt(matchIndex)]?.participants[parseInt(participantIndex)];
                    return participant && !participant.isBye ? (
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
          <div className="flex justify-end mt-12 gap-4">
            <button
              className="px-8 py-4 bg-[#95C11F] text-white rounded-xl font-semibold hover:bg-[#86ae1b] transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center gap-3"
              onClick={() => {
                // Convert matches data to final fixtures format
                const allMatches = [];
                let matchId = 1;
                
                roundStructure.forEach((round) => {
                  matches[round.key]?.forEach((match) => {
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
                const fullTournamentData = {
                  name: location.state?.name || location.state?.tournamentName || tournamentName,
                  selectedSports: location.state?.selectedSports || [],
                  image: location.state?.image || '',
                  fixtureData: location.state?.fixtureData || {},
                  fixtureType: location.state?.fixtureType || fixtureType,
                  numberOfPlayers: location.state?.numberOfPlayers || players.length,
                  matchType: location.state?.matchType || '',
                  players: location.state?.players || players,
                  seedingConfiguration: location.state?.seedingConfiguration || {},
                  useSeeds: location.state?.useSeeds || false,
                  useSpecialSeeding: location.state?.useSpecialSeeding || false,
                  totalParticipants: location.state?.totalParticipants || players.length,
                  startDate: location.state?.startDate || '',
                  endDate: location.state?.endDate || '',
                  location: location.state?.location || '',
                  currentSport: location.state?.currentSport || sport,
                  matches: allMatches,
                  tournamentId
                };
                localStorage.setItem('tournamentDraft', JSON.stringify(fullTournamentData));
                navigate('/single-elimination-finals', {
                  state: fullTournamentData
                });
              }}
            >
              <Trophy size={24} />
              Generate Final Fixtures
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