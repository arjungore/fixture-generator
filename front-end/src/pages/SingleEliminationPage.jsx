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

const DraggableParticipant = ({ participant, id, isDragging, justSwapped, showSeed, isSpecialSeeded }) => {
  // Don't make BYE entries or special seeded players draggable
  if (participant.isBye || isSpecialSeeded) {
    return (
      <div className={`flex items-center gap-3 p-2 border-b last:border-b-0 border-gray-200 ${
        participant.isBye 
          ? 'bg-gray-50' 
          : 'bg-gradient-to-r from-purple-50 to-purple-100 border-l-4 border-purple-500'
      }`}>
        <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
          participant.isBye 
            ? 'bg-gray-200 text-gray-400' 
            : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
        }`}>
          {participant.isBye ? '-' : (participant.originalIndex !== undefined ? participant.originalIndex + 1 : 'SS')}
        </div>
        <span className={`flex-1 text-sm font-semibold ${
          participant.isBye 
            ? 'text-gray-400' 
            : 'text-purple-800'
        }`}>
          {participant.name}
          {isSpecialSeeded && (
            <span className="text-xs text-purple-600 ml-1">
              (Advanced to {participant.advancedToRound || 'Later Round'})
            </span>
          )}
        </span>
        {isSpecialSeeded && (
          <div className="flex items-center gap-1">
            <span className="text-xs bg-gradient-to-r from-purple-500 to-purple-600 text-white px-2 py-1 rounded-full font-bold shadow-sm">
              SS#{participant.specialSeedPosition}
            </span>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
          </div>
        )}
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
          const isSpecialSeeded = participant.isSpecialSeeded;
          const participantKey = participant._id || `${round}-${matchIndex}-${index}`;  // Always use position-based key for uniqueness
          
          return (
            <DroppableSlot 
              key={participantKey}
              id={participantId}
              isByePosition={isByePosition || isSpecialSeeded} // Don't allow dropping on special seeded positions
            >
              {!isWinnerBox && (
                <DraggableParticipant
                  participant={participant}
                  id={participantId}
                  isDragging={false}
                  justSwapped={wasSwapped}
                  showSeed={isFirstRound}
                  isSpecialSeeded={isSpecialSeeded}
                />
              )}
              {isWinnerBox && (
                <div className={`flex items-center gap-3 p-2 border-b last:border-b-0 border-gray-200 ${
                  isSpecialSeeded 
                    ? 'bg-gradient-to-r from-purple-50 to-purple-100 border-l-4 border-purple-500' 
                    : ''
                }`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
                    isSpecialSeeded 
                      ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md' 
                      : 'bg-gray-200 text-gray-700'
                  }`}>
                    {participant.originalIndex !== undefined ? participant.originalIndex + 1 : (isSpecialSeeded ? 'SS' : '')}
                  </div>
                  <span className={`flex-1 text-sm ${
                    isSpecialSeeded 
                      ? 'text-purple-800 font-semibold' 
                      : 'text-gray-800'
                  }`}>
                    {participant.name}
                    {isSpecialSeeded && (
                      <span className="text-xs text-purple-600 ml-1 block">
                        Advanced to {participant.advancedToRound || 'Later Round'}
                      </span>
                    )}
                  </span>
                  {isFirstRound && participant.seed && (
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                      #{participant.seed}
                    </span>
                  )}
                  {isSpecialSeeded && (
                    <div className="flex items-center gap-1">
                      <span className="text-xs bg-gradient-to-r from-purple-500 to-purple-600 text-white px-2 py-1 rounded-full font-bold shadow-sm">
                        SS#{participant.specialSeedPosition}
                      </span>
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    </div>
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
    isFromKnockout = false,
  } = location.state || {};

  // Debug log to check if isFromKnockout is being passed correctly
  console.log('SingleEliminationPage - isFromKnockout:', isFromKnockout);
  console.log('SingleEliminationPage - location.state:', location.state);
  console.log('SingleEliminationPage - tournamentId:', tournamentId);
  console.log('SingleEliminationPage - players passed:', players);

  // Add alert to see component state immediately
  console.log('Component rendered - about to set up useEffect');

  // Function to shuffle array (Fisher-Yates shuffle)
  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Function to calculate tournament structure with special seeding support
  const calculateTournamentStructure = (regularPlayerCount, specialSeedsCount) => {
    if (regularPlayerCount < 2) return [];
    
    // Compute how many semifinal spots are left after special seeds
    const semifinalSpots = 4 - specialSeedsCount;
    
    // Find the minimum bracket size needed to get enough regular players to semifinals
    let bracketSize = 1;
    while (bracketSize < regularPlayerCount) bracketSize *= 2;
    
    // Number of rounds before semifinals
    const roundsBeforeSF = Math.ceil(Math.log2(bracketSize)) - Math.ceil(Math.log2(semifinalSpots));
    
    // Build structure
    const structure = [];
    let currentRoundSize = bracketSize;
    let roundNumber = 1;
    
    while (currentRoundSize > semifinalSpots) {
      let roundName;
      if (currentRoundSize === 16) roundName = 'Round of 16';
      else if (currentRoundSize === 8) roundName = 'Quarter Finals';
      else roundName = `Round ${roundNumber}`;
      
      structure.push({ key: `round${roundNumber}`, name: roundName, matches: currentRoundSize / 2 });
      
      currentRoundSize = currentRoundSize / 2;
      roundNumber++;
    }
    
    // Add semifinals and finals
    structure.push({ key: `semifinals`, name: 'Semi Finals', matches: 2 });
    structure.push({ key: `finals`, name: 'Finals', matches: 1 });
    
    return structure;
  };

  const generateBracket = (playersList) => {
    try {
      if (!playersList || playersList.length === 0) {
        return {};
      }

      // Split players
      const specialSeeds = playersList.filter(p => p.specialSeed || p.isSpecialSeed);
      const regularPlayers = playersList.filter(p => !p.specialSeed && !p.isSpecialSeed && !p.isBye);
      
      // Shuffle regular players
      const shuffledRegular = shuffleArray(regularPlayers);

      // Calculate structure
      const structure = calculateTournamentStructure(shuffledRegular.length, specialSeeds.length);
      setRoundStructure(structure);

      // --- BYE Calculation and Placement ---
      // Calculate number of BYEs for the first round
      // PlayersInDraw = TotalPlayers - SpecialSeededPlayers
      // BYEs = next power of 2 - PlayersInDraw
      const playersInDraw = playersList.length - specialSeeds.length;
      let bracketSize = 1;
      while (bracketSize < playersInDraw) bracketSize *= 2;
      const numByes = bracketSize - playersInDraw;
      setNumberOfByes(numByes);
      // --- End BYE Calculation ---

      // Build bracket
      const bracket = {};

      // Early rounds (before semifinals)
      structure.forEach((round, roundIndex) => {
        if (round.key === 'semifinals' || round.key === 'finals') return;
        const roundMatches = [];
        for (let i = 0; i < round.matches; i++) {
          roundMatches.push({
            title: `Match ${i + 1 + (roundIndex > 0 ? structure[roundIndex - 1].matches : 0)}`,
            participants: [ { name: 'TBD', isBye: false }, { name: 'TBD', isBye: false } ]
          });
        }
        bracket[round.key] = roundMatches;
      });
      // Ensure every round key in roundStructure has an array, even if empty
      structure.forEach(round => {
        if (!bracket[round.key]) {
          bracket[round.key] = [];
        }
      });

      // --- Bracket Generation ---
      // Build bracket structure with proper seeding and BYE distribution
      if (structure.length > 0 && bracket[structure[0].key]) {
        const firstRound = bracket[structure[0].key];
        const totalSlots = firstRound.length * 2;
        
        // Initialize all slots as empty
        for (let i = 0; i < firstRound.length; i++) {
          firstRound[i].participants = [
            { name: '', isBye: false },
            { name: '', isBye: false }
          ];
        }
        
        // --- BYE Placement Pattern (First Priority) ---
        // IMPORTANT: A match gets a BYE, not individual players
        // When a match has a BYE, one player advances automatically and the other slot is empty
        // Only ONE BYE per match - no match can have two BYEs
        const totalMatches = firstRound.length;
        
        console.log(`=== BYE PLACEMENT ===`);
        console.log(`Total matches: ${totalMatches}, BYEs to place: ${numByes}`);
        
        if (numByes > 0) {
          const byeMatches = [];
          const lowerHalfStart = Math.floor(totalMatches / 2);
          
          // Define which matches get BYEs according to the new pattern:
          // 1st BYE: last match in lower half
          // 2nd BYE: first match in upper half  
          // 3rd BYE: first match in lower half
          // 4th BYE: last match in upper half
          // And so on...
          
          for (let b = 0; b < numByes; b++) {
            let matchIdx;
            
            if (b % 4 === 0) {
              // 1st, 5th, 9th... BYE: last match in lower half
              matchIdx = totalMatches - 1;
            } else if (b % 4 === 1) {
              // 2nd, 6th, 10th... BYE: first match in upper half
              matchIdx = 0;
            } else if (b % 4 === 2) {
              // 3rd, 7th, 11th... BYE: first match in lower half
              matchIdx = lowerHalfStart;
            } else {
              // 4th, 8th, 12th... BYE: last match in upper half
              matchIdx = lowerHalfStart - 1;
            }
            
            // Ensure we don't assign the same match twice and it's within bounds
            if (matchIdx >= 0 && matchIdx < totalMatches && !byeMatches.includes(matchIdx)) {
              byeMatches.push(matchIdx);
            } else {
              // Find any available match if the preferred one is taken
              for (let m = 0; m < totalMatches && byeMatches.length < numByes; m++) {
                if (!byeMatches.includes(m)) {
                  byeMatches.push(m);
                  break;
                }
              }
            }
          }
          
          console.log(`Upper half: matches 1-${lowerHalfStart}, Lower half: matches ${lowerHalfStart + 1}-${totalMatches}`);
          const uniqueByeMatches = byeMatches.slice(0, Math.min(numByes, totalMatches));
          
          console.log(`Matches that will get BYEs:`, uniqueByeMatches.map(m => m + 1));
          
          // Place BYEs in matches - one BYE per match
          // BYE goes in the second position (index 1) of each match
          let byesPlaced = 0;
          for (let matchIdx of uniqueByeMatches) {
            if (byesPlaced < numByes && matchIdx < totalMatches) {
              firstRound[matchIdx].participants[1] = { name: 'BYE', isBye: true };
              byesPlaced++;
              console.log(`Match ${matchIdx + 1} gets a BYE (position 2)`);
            }
          }
          
          console.log(`Total BYEs placed: ${byesPlaced}, Expected: ${numByes}`);
        }
        
        // --- Regular Players Placement (Second Priority) ---
        // Separate seeded and non-seeded players from shuffled regular players
        const seededPlayers = shuffledRegular.filter(p => p.seed);
        const nonSeededPlayers = shuffledRegular.filter(p => !p.seed);
        
        // Sort seeded players by seed number (don't shuffle seeded players)
        seededPlayers.sort((a, b) => (a.seed || 0) - (b.seed || 0));
        
        // Place seeded players first in strategic positions
        let seededIndex = 0;
        const seededPositions = [];
        
        // Define seeded player positions (distributed across the bracket)
        if (seededPlayers.length > 0) {
          seededPositions.push([0, 0]); // 1st seed: first match, upper half
          if (seededPlayers.length > 1) seededPositions.push([totalMatches - 1, 1]); // 2nd seed: last match, lower half
          if (seededPlayers.length > 2) seededPositions.push([Math.floor(totalMatches / 2), 0]); // 3rd seed: middle, upper half
          if (seededPlayers.length > 3) seededPositions.push([Math.floor(totalMatches / 2) - 1, 1]); // 4th seed: middle, lower half
          
          // For additional seeded players, distribute them evenly
          for (let i = 4; i < seededPlayers.length; i++) {
            const matchIdx = Math.floor((i * totalMatches) / seededPlayers.length);
            const playerIdx = i % 2;
            seededPositions.push([matchIdx, playerIdx]);
          }
        }
        
        // Place seeded players - they can coexist with BYEs in the same match
        for (let s = 0; s < seededPlayers.length && s < seededPositions.length; s++) {
          let [matchIdx, playerIdx] = seededPositions[s];
          
          // Check if this position is occupied by a BYE or already has a player
          if (firstRound[matchIdx].participants[playerIdx].isBye || 
              (firstRound[matchIdx].participants[playerIdx].name && firstRound[matchIdx].participants[playerIdx].name !== '')) {
            
            // Try the other position in the same match first
            const altPlayerIdx = playerIdx === 0 ? 1 : 0;
            if (!firstRound[matchIdx].participants[altPlayerIdx].isBye && 
                firstRound[matchIdx].participants[altPlayerIdx].name === '') {
              playerIdx = altPlayerIdx;
            } else {
              // Search for any available position (not BYE and empty)
              let foundAlternative = false;
              for (let i = 0; i < firstRound.length && !foundAlternative; i++) {
                for (let j = 0; j < 2 && !foundAlternative; j++) {
                  if (!firstRound[i].participants[j].isBye && 
                      firstRound[i].participants[j].name === '') {
                    matchIdx = i;
                    playerIdx = j;
                    foundAlternative = true;
                  }
                }
              }
              
              if (!foundAlternative) {
                console.log(`Could not find position for seed ${s + 1} (${seededPlayers[s].name})`);
                continue;
              }
            }
          }
          
          // Place the seeded player
          firstRound[matchIdx].participants[playerIdx] = { 
            ...seededPlayers[s], 
            isBye: false, 
            seed: seededPlayers[s].seed 
          };
          console.log(`Placed seed ${seededPlayers[s].seed} (${seededPlayers[s].name}) in match ${matchIdx + 1}, position ${playerIdx + 1}`);
        }
        
        // Place non-seeded players in remaining empty slots (not BYEs, not occupied)
        let nonSeededIndex = 0;
        for (let i = 0; i < firstRound.length && nonSeededIndex < nonSeededPlayers.length; i++) {
          for (let j = 0; j < 2 && nonSeededIndex < nonSeededPlayers.length; j++) {
            if (!firstRound[i].participants[j].isBye && 
                firstRound[i].participants[j].name === '') {
              firstRound[i].participants[j] = { 
                ...nonSeededPlayers[nonSeededIndex], 
                isBye: false, 
                seed: nonSeededPlayers[nonSeededIndex].seed 
              };
              console.log(`Placed non-seeded player ${nonSeededPlayers[nonSeededIndex].name} in match ${i + 1}, position ${j + 1}`);
              nonSeededIndex++;
            }
          }
        }
        
        // Fill any remaining empty slots with 'TBD' (but NEVER overwrite BYEs)
        
        // Count BYEs before TBD fill for verification
        let byeCountBefore = 0;
        firstRound.forEach(match => {
          match.participants.forEach(p => {
            if (p.isBye) byeCountBefore++;
          });
        });
        console.log(`BYEs before TBD fill: ${byeCountBefore}`);
        
        firstRound.forEach(match => {
          match.participants = match.participants.map(p => {
            // Keep BYEs and players with names, only replace truly empty slots
            if (p.isBye || (p.name && p.name !== '')) {
              return p;
            }
            return { name: 'TBD', isBye: false };
          });
        });
        
        // Count BYEs after TBD fill to verify they weren't overwritten
        let byeCountAfter = 0;
        firstRound.forEach(match => {
          match.participants.forEach(p => {
            if (p.isBye) byeCountAfter++;
          });
        });
        console.log(`BYEs after TBD fill: ${byeCountAfter}`);
        console.log(`Expected BYEs: ${numByes}`);
        
        if (byeCountAfter !== numByes) {
          console.error(`BYE count mismatch! Expected: ${numByes}, Actual: ${byeCountAfter}`);
        } else {
          console.log(`✓ BYE count verification passed: ${byeCountAfter} BYEs correctly placed`);
        }
        
        console.log('=== BRACKET GENERATION END ===');
      }
      // --- End Bracket Generation ---

      // Semifinals: place special seeds directly
      const semifinals = [
        { title: 'Semifinal 1', participants: [ { name: 'TBD', isBye: false }, { name: 'TBD', isBye: false } ] },
        { title: 'Semifinal 2', participants: [ { name: 'TBD', isBye: false }, { name: 'TBD', isBye: false } ] }
      ];
      // Place special seeds in semifinals
      specialSeeds.forEach((seed, i) => {
        semifinals[i].participants[0] = {
          ...seed,
          isSpecialSeeded: true,
          specialSeedPosition: i + 1,
          advancedToRound: 'Semi Finals'
        };
      });
      bracket['semifinals'] = semifinals;

      // Finals
      bracket['finals'] = [
        { title: 'Final', participants: [ { name: 'TBD', isBye: false }, { name: 'TBD', isBye: false } ] }
      ];

      // Later rounds: fill with "Winner of Match X"
      structure.forEach((round, roundIndex) => {
        if (round.key === 'semifinals' || round.key === 'finals') return;
        const nextRoundKey = structure[roundIndex + 1]?.key;
        if (nextRoundKey && bracket[nextRoundKey]) {
          bracket[nextRoundKey].forEach((match, matchIdx) => {
            match.participants.forEach((p, pIdx) => {
              if (p.name === 'TBD') {
                match.participants[pIdx] = { name: `Winner of Match ${matchIdx * 2 + pIdx + 1}`, isBye: false };
              }
            });
          });
        }
      });

      // Semifinals: fill empty slots with "Winner of QF X"
      semifinals.forEach((match, i) => {
        match.participants.forEach((p, j) => {
          if (!p.isSpecialSeeded && p.name === 'TBD') {
            match.participants[j] = { name: `Winner of QF ${i * 2 + j + 1}`, isBye: false };
          }
        });
      });

      // Finals: fill with "Winner of SF X"
      bracket['finals'][0].participants = [
        { name: 'Winner of SF 1', isBye: false },
        { name: 'Winner of SF 2', isBye: false }
      ];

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
        console.log('=== LOAD PLAYERS FROM DATABASE START ===');
        console.log('tournamentId:', tournamentId);
        console.log('isFromKnockout:', isFromKnockout);
        console.log('players passed:', players);
        
        // If we have passed players and this is from knockout, use them immediately
        if (isFromKnockout && players && players.length > 0) {
          console.log('Using passed players directly for knockout:', players);
          setTournamentPlayers(players);
          return;
        }
        
        if (tournamentId && isFromKnockout) {
          setLoadingPlayers(true);
          
          try {
            console.log('Loading knockout qualifiers from database...');
            const qualifiersResponse = await tournamentAPI.getKnockoutQualifiers(tournamentId);
            console.log('Qualifiers API response:', qualifiersResponse);
            
            if (qualifiersResponse && qualifiersResponse.qualifiers && qualifiersResponse.qualifiers.length > 0) {
              console.log('Found knockout qualifiers:', qualifiersResponse.qualifiers);
              setTournamentPlayers(qualifiersResponse.qualifiers);
              setLoadingPlayers(false);
              console.log('=== KNOCKOUT QUALIFIERS LOADED SUCCESSFULLY ===');
              return;
            } else {
              console.log('No knockout qualifiers found in response, using passed players');
              setTournamentPlayers(players || []);
            }
          } catch (apiError) {
            console.error('API Error loading knockout qualifiers:', apiError);
            console.log('Falling back to passed players');
            setTournamentPlayers(players || []);
          }
          setLoadingPlayers(false);
        }
        
        // Regular tournament flow
        else if (tournamentId && !isFromKnockout) {
          setLoadingPlayers(true);
          try {
            console.log('Loading regular players from database...');
            const response = await tournamentAPI.getPlayers(tournamentId);
            console.log('Regular players API response:', response);
            
            if (response && response.players && response.players.length > 0) {
              console.log('Found regular players:', response.players);
              setTournamentPlayers(response.players);
            } else {
              console.log('No regular players found, using passed players:', players);
              setTournamentPlayers(players || []);
            }
          } catch (error) {
            console.error('Error loading players from database:', error);
            setTournamentPlayers(players || []);
          }
          setLoadingPlayers(false);
        } 
        
        // No tournament ID - use passed players
        else {
          console.log('No tournament ID, using passed players:', players);
          setTournamentPlayers(players || []);
        }
        
        console.log('=== LOAD PLAYERS FROM DATABASE END ===');
      } catch (error) {
        console.error('Error in loadPlayersFromDatabase:', error);
        setTournamentPlayers(players || []);
        setLoadingPlayers(false);
      }
    };

    loadPlayersFromDatabase();
  }, [tournamentId, players, isFromKnockout, location.state]);

  // Initialize bracket when players are loaded
  useEffect(() => {
    try {
      const playersToUse = (tournamentPlayers && tournamentPlayers.length > 0) ? tournamentPlayers : (players || []);
      console.log('Players to use for bracket generation:', playersToUse);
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
    
    // Prevent dragging if participant is BYE or special seeded
    if (participant?.isBye || participant?.isSpecialSeeded) {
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
      
      // Only allow swapping within the same round and prevent swapping with BYE positions or special seeded players
      if (activeRound === overRound && !activeParticipant.isBye && !overParticipant.isBye && 
          !activeParticipant.isSpecialSeeded && !overParticipant.isSpecialSeeded) {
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
          <div className="grid grid-cols-2 md:grid-cols-6 gap-6 mb-12">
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
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500 opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {players.filter(p => p.specialSeed).length}
              </div>
              <div className="text-sm font-medium text-gray-600">Special Seeds</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">{numberOfByes}</div>
              <div className="text-sm font-medium text-gray-600">Total Byes</div>
            </div>
          </div>

          {/* Special Seeding Information Banner */}
          {playersToDisplay.some(p => p.specialSeed) && (
            <div className="bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-2xl p-6 mb-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-purple-800 mb-2">Special Seeding Active</h3>
                  <p className="text-sm text-purple-700 leading-relaxed mb-2">
                    <strong>{playersToDisplay.filter(p => p.specialSeed).length} player(s)</strong> have been granted special seeding based on past performance. 
                    These players will automatically advance to later rounds without competing in early matches.
                  </p>
                  <div className="flex items-center gap-2 text-xs text-purple-600">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    <span>Special seeded players are highlighted in purple and marked with SS# badges</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fixtures Header */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Trophy size={32} className="text-[#95C11F]" />
              Tournament Bracket
            </h2>
            <div className="text-sm text-gray-600 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100">
              Drag and drop participants to swap their positions within the same round
              {playersToDisplay.some(p => p.specialSeed) && (
                <span className="block text-purple-600 mt-1">
                  • Special seeded (purple) and BYE players cannot be moved
                </span>
              )}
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
                            {matches[round.key] && matches[round.key].length > 0 ? (
                              matches[round.key].map((match, index) => (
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
                              ))
                            ) : (
                              <div className="text-gray-400 text-center py-8 w-full">No matches in this round</div>
                            )}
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