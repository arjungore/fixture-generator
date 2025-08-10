import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Helper: Shuffle array (Fisher-Yates)
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// Helper: Generate a true double elimination bracket structure with randomization and seeding
function generateTrueDoubleElimination(players) {
  // Separate seeded and unseeded players
  const seededPlayers = players.filter(p => p && p.seed && !p.isBye).sort((a, b) => a.seed - b.seed);
  const specialSeededPlayers = players.filter(p => p && p.specialSeed && !p.seed && !p.isBye);
  const unseededPlayers = players.filter(p => p && !p.seed && !p.specialSeed && !p.isBye);
  const shuffledUnseeded = shuffleArray(unseededPlayers);

  // Calculate the number of players and rounds
  const n = seededPlayers.length + specialSeededPlayers.length + shuffledUnseeded.length;
  const rounds = Math.ceil(Math.log2(n));
  const nextPow2 = Math.pow(2, rounds);
  const numByes = nextPow2 - n;

  // --- ROUND 1 LOGIC ---
  // 1. Place BYEs first, following standard pattern
  // 2. Place seeded players in bracket positions, skipping BYE matches
  // 3. Fill remaining slots with special seeded and unseeded players

  // Standard bracket positions for seeds (up to 8)
  const seedPositions = [
    0,
    nextPow2 - 1,
    Math.floor(nextPow2 / 2),
    Math.floor(nextPow2 / 4),
    Math.floor((nextPow2 * 3) / 4),
    Math.floor(nextPow2 / 8),
    Math.floor((nextPow2 * 7) / 8),
    Math.floor((nextPow2 * 3) / 8)
  ];

  // BYE positions (custom pattern)
  const byePositions = [];
  const half = nextPow2 / 2;
  for (let i = 0; i < numByes; i++) {
    if (i % 4 === 0) {
      // 1st, 5th, 9th... BYE: last match in lower half
      byePositions.push(nextPow2 - 2); // last match, first slot
    } else if (i % 4 === 1) {
      // 2nd, 6th, 10th... BYE: first player in upper half
      byePositions.push(0); // first slot
    } else if (i % 4 === 2) {
      // 3rd, 7th, 11th... BYE: first player in lower half
      byePositions.push(half); // lower half, first slot
    } else if (i % 4 === 3) {
      // 4th, 8th, 12th... BYE: last player in upper half
      byePositions.push(half - 2); // upper half, last match, first slot
    }
  }

  // Build round 1 positions array
  let round1Positions = Array(nextPow2).fill(null);
  let byeMatchesUsed = new Set();

  // Place BYEs: assign to matches, never two BYEs per match
  byePositions.forEach(pos => {
    const matchIdx = Math.floor(pos / 2);
    if (!byeMatchesUsed.has(matchIdx)) {
      // Place BYE in first available slot in the match
      const slot1 = matchIdx * 2;
      const slot2 = matchIdx * 2 + 1;
      if (!round1Positions[slot1]) {
        round1Positions[slot1] = { name: 'BYE', isBye: true };
      } else if (!round1Positions[slot2]) {
        round1Positions[slot2] = { name: 'BYE', isBye: true };
      }
      byeMatchesUsed.add(matchIdx);
    }
    // If match already has a BYE, skip
  });

  // Place seeded players in standard bracket positions, skipping BYE matches
  let seedIdx = 0;
  for (let i = 0; i < seedPositions.length && seedIdx < seededPlayers.length; i++) {
    const pos = seedPositions[i];
    if (!round1Positions[pos]) {
      round1Positions[pos] = { ...seededPlayers[seedIdx] };
      seedIdx++;
    }
  }

  // Fill remaining slots with special seeded and unseeded players
  const remainingPlayers = [...specialSeededPlayers, ...shuffledUnseeded];
  let remIdx = 0;
  for (let i = 0; i < round1Positions.length && remIdx < remainingPlayers.length; i++) {
    if (!round1Positions[i]) {
      round1Positions[i] = { ...remainingPlayers[remIdx] };
      remIdx++;
    }
  }

  // Fill any remaining empty slots with BYE (should not be needed, but for safety)
  for (let i = 0; i < round1Positions.length; i++) {
    if (!round1Positions[i]) {
      round1Positions[i] = { name: 'BYE', isBye: true };
    }
  }

  // Create first round matches (no two BYEs in a match)
  let firstRoundMatches = [];
  for (let i = 0; i < nextPow2; i += 2) {
    const p1 = round1Positions[i];
    const p2 = round1Positions[i + 1];
    // If both are BYE, move one BYE to next available slot with a player
    if (p1.isBye && p2 && p2.isBye) {
      // Find next slot with a player
      let found = false;
      for (let j = i + 2; j < nextPow2; j++) {
        if (round1Positions[j] && !round1Positions[j].isBye) {
          round1Positions[i + 1] = round1Positions[j];
          round1Positions[j] = { name: 'BYE', isBye: true };
          found = true;
          break;
        }
      }
    }
    firstRoundMatches.push([
      round1Positions[i],
      round1Positions[i + 1]
    ]);
  }

  // Winners bracket rounds
  const winners = [];
  let matches = nextPow2 / 2;
  for (let i = 0; i < rounds; i++) {
    winners.push({
      key: `W${i + 1}`,
      name: `Winners Round ${i + 1}`,
      matches,
      type: 'winners',
    });
    matches = Math.floor(matches / 2);
  }
  // Losers bracket rounds (2*rounds-1)
  const losers = [];
  let losersMatches = nextPow2 / 2;
  for (let i = 0; i < 2 * rounds - 1; i++) {
    if (i === 0) {
      losersMatches = nextPow2 / 4;
    } else if (i % 2 === 1) {
      losersMatches = losersMatches;
    } else {
      losersMatches = Math.floor(losersMatches / 2);
    }
    losers.push({
      key: `L${i + 1}`,
      name: `Losers Round ${i + 1}`,
      matches: losersMatches,
      type: 'losers',
    });
  }
  // Return all bracket data
  return {
    winners,
    losers,
    allPlayers: round1Positions.filter(p => p && !p.isBye),
    firstRoundMatches
  };
}

function DoubleEliminationPage() {
  const location = useLocation();
  const params = useParams();
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [firstRoundMatches, setFirstRoundMatches] = useState([]);
  const [bracket, setBracket] = useState({ winners: [], losers: [] });
  const contentRef = useRef(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let loadedPlayers = location.state?.players || [];
    if (!loadedPlayers.length) {
      const draft = localStorage.getItem('tournamentDraft');
      if (draft) {
        const parsed = JSON.parse(draft);
        loadedPlayers = parsed.players || [];
      }
    }
    // Assign originalIndex if not present
    loadedPlayers = loadedPlayers.map((p, i) => ({ ...p, originalIndex: p.originalIndex !== undefined ? p.originalIndex : i }));
    const bracketData = generateTrueDoubleElimination(loadedPlayers);
    setPlayers(bracketData.allPlayers); // flat array
    setFirstRoundMatches(bracketData.firstRoundMatches); // array of pairs
    setBracket({ winners: bracketData.winners, losers: bracketData.losers });
  }, [location.state]);

  // Info/statistics
  const totalRounds = bracket.winners.length + bracket.losers.length;
  const totalMatches = bracket.winners.reduce((sum, r) => sum + r.matches, 0) + bracket.losers.reduce((sum, r) => sum + r.matches, 0);

  // Bracket rendering helpers
  const getWinnersMatches = () => {
    if (!firstRoundMatches.length || !bracket.winners.length) return [];
    const matches = [];
    for (let i = 0; i < firstRoundMatches.length; i++) {
      const p1 = firstRoundMatches[i][0] || { name: 'TBD', isBye: false };
      const p2 = firstRoundMatches[i][1] || { name: 'TBD', isBye: false };
      matches.push({
        title: `Match ${i + 1}`,
        team1: p1.name,
        team2: p2.name,
        team1Seed: p1.seed,
        team2Seed: p2.seed,
        label: 'Winners Bracket Match',
      });
    }
    return matches;
  };
  const getLosersMatches = (roundIdx) => {
    // For demo: just show 'Loser of W1', 'Loser of W2', etc. in first round, then propagate
    if (!bracket.losers.length) return [];
    const round = bracket.losers[roundIdx];
    if (!round) return [];
    const matches = [];
    for (let i = 0; i < round.matches; i++) {
      let team1 = 'TBD', team2 = 'TBD';
      if (roundIdx === 0) {
        team1 = `Loser of Winners Match ${i * 2 + 1}`;
        team2 = `Loser of Winners Match ${i * 2 + 2}`;
      } else {
        team1 = `Winner of Losers Match ${i * 2 + 1}`;
        team2 = `Winner of Losers Match ${i * 2 + 2}`;
      }
      matches.push({
        title: `Match ${i + 1}`,
        team1,
        team2,
        label: 'Losers Bracket Match',
      });
    }
    return matches;
  };

  // MatchBox styled as in Single Elimination
  const MatchBox = ({ title, team1, team2, team1Seed, team2Seed }) => {
    // Helper to get player number by original add order
    const getPlayerAddOrder = (name, isBye) => {
      if (isBye) return '-';
      if (!name || name === 'TBD') return '-';
      const idx = players.findIndex(
        (p) => p && p.name && p.name.toLowerCase() === name.toLowerCase()
      );
      if (idx !== -1) {
        const player = players[idx];
        if (player.originalIndex !== undefined) return player.originalIndex + 1;
        return idx + 1;
      }
      return '-';
    };
    // Helper to render a row (handles BYE styling)
    const renderRow = (name, isBye, seed) => {
      return (
        <div className={`flex items-center gap-3 p-2 border-b border-gray-200 ${isBye ? 'bg-gray-50' : ''}`}>
          <div className={`w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center font-bold ${isBye ? 'text-gray-400' : 'text-gray-700'}`}>
            {getPlayerAddOrder(name, isBye)}
          </div>
          <span className={`flex-1 text-sm ${isBye ? 'text-gray-400' : 'text-gray-800'}`}>{isBye ? 'BYE' : (name || 'TBD')}</span>
          {seed !== undefined && !isBye && (
            <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-bold">#{seed}</span>
          )}
        </div>
      );
    };
    // Find if team1/team2 is BYE
    const isBye1 = team1 === 'BYE';
    const isBye2 = team2 === 'BYE';
    return (
      <div className="bg-black rounded-lg overflow-hidden w-[220px] shadow-lg mb-4">
        <div className="bg-black px-3 py-2 text-white text-sm">{title}</div>
        <div className="bg-white rounded-b-lg">
          {renderRow(team1, isBye1, team1Seed)}
          <div className="flex items-center gap-3 p-2 border-b-0 border-gray-200">
            <div className={`w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center font-bold ${isBye2 ? 'text-gray-400' : 'text-gray-700'}`}>
              {getPlayerAddOrder(team2, isBye2)}
            </div>
            <span className={`flex-1 text-sm ${isBye2 ? 'text-gray-400' : 'text-gray-800'}`}>{isBye2 ? 'BYE' : (team2 || 'TBD')}</span>
            {team2Seed !== undefined && !isBye2 && (
              <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-bold">#{team2Seed}</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Prepare a unified rounds array (interleaving winners and losers rounds in order)
  const unifiedRounds = [];
  bracket.winners.forEach((wRound, i) => {
    unifiedRounds.push({ ...wRound, bracketType: 'winners' });
    if (bracket.losers[i]) unifiedRounds.push({ ...bracket.losers[i], bracketType: 'losers' });
  });
  // Add any remaining losers rounds
  for (let i = bracket.winners.length; i < bracket.losers.length; i++) {
    unifiedRounds.push({ ...bracket.losers[i], bracketType: 'losers' });
  }

  // Assign unique match numbers across all rounds (correct winner/loser references)
  let globalMatchNumber = 1;
  const matchesByUnifiedRound = {};
  const roundFirstMatchNumbers = [];
  let matchNumber = 1;

  unifiedRounds.forEach((round, idx) => {
    let matches = [];
    roundFirstMatchNumbers[idx] = matchNumber;
    if (round.bracketType === 'winners') {
      if (idx === 0) {
        // First winners round - use firstRoundMatches data
        firstRoundMatches.forEach((match, i) => {
          const [p1, p2] = match;
          matches.push({
            title: `Match ${matchNumber}`,
            team1: p1.name,
            team2: p2.name,
            team1Seed: p1.seed,
            team2Seed: p2.seed,
            label: 'Winners Bracket Match',
            matchNumber: matchNumber++
          });
        });
      } else {
        const prevFirst = roundFirstMatchNumbers[idx - 2 >= 0 ? idx - 2 : 0];
        for (let i = 0; i < round.matches; i++) {
          const prevMatch1 = prevFirst + i * 2;
          const prevMatch2 = prevFirst + i * 2 + 1;
          matches.push({
            title: `Match ${matchNumber}`,
            team1: `Winner of Match ${prevMatch1}`,
            team2: `Winner of Match ${prevMatch2}`,
            label: 'Winners Bracket Match',
            matchNumber: matchNumber++
          });
        }
      }
    } else {
      // Losers bracket (improved logic)
      // For double elimination, losers bracket is more complex. We'll use a standard mapping:
      // - First losers round: losers of first winners round
      // - Next losers rounds: mix of previous losers and new losers from winners
      if (idx === 1) {
        // First losers round (after first winners)
        for (let i = 0; i < round.matches; i++) {
          matches.push({
            title: `Match ${matchNumber}`,
            team1: `Loser of Match ${i * 2 + 1}`,
            team2: `Loser of Match ${i * 2 + 2}`,
            label: 'Losers Bracket Match',
            matchNumber: matchNumber++
          });
        }
      } else {
        // For subsequent losers rounds, alternate between previous losers and new losers from winners
        const prevLosersIdx = idx - 2 >= 0 ? idx - 2 : 1;
        const prevLosersFirst = roundFirstMatchNumbers[prevLosersIdx];
        const winnersIdx = Math.floor(idx / 2);
        const winnersFirst = roundFirstMatchNumbers[winnersIdx * 2];
        for (let i = 0; i < round.matches; i++) {
          let team1, team2;
          if (idx % 2 === 0) {
            // Even-indexed losers rounds: both from previous losers round
            team1 = `Winner of Match ${prevLosersFirst + i * 2}`;
            team2 = `Winner of Match ${prevLosersFirst + i * 2 + 1}`;
          } else {
            // Odd-indexed losers rounds: one from previous losers, one new loser from winners
            team1 = `Winner of Match ${prevLosersFirst + i}`;
            team2 = `Loser of Match ${winnersFirst + i}`;
          }
          matches.push({
            title: `Match ${matchNumber}`,
            team1,
            team2,
            label: 'Losers Bracket Match',
            matchNumber: matchNumber++
          });
        }
      }
    }
    matchesByUnifiedRound[round.key] = matches;
  });

  // Add Grand Final
  const grandFinalMatchNumber = globalMatchNumber;
  const grandFinal = {
    title: `Grand Final (Match ${grandFinalMatchNumber})`,
    team1: `Winner of Match ${globalMatchNumber - 2}`,
    team2: `Winner of Match ${globalMatchNumber - 1}`,
    label: 'Grand Final',
    matchNumber: grandFinalMatchNumber
  };

  // Winners and Losers bracket rendering (stacked)
  const renderStackedBrackets = () => {
    // Winners Bracket
    const getWinnersColumnHeight = () => {
      const firstRoundMatches = matchesByUnifiedRound[unifiedRounds.find(r => r.bracketType === 'winners')?.key] || [];
      return firstRoundMatches.length * 150;
    };
    // Losers Bracket
    const getLosersColumnHeight = () => {
      const firstRoundMatches = matchesByUnifiedRound[unifiedRounds.find(r => r.bracketType === 'losers')?.key] || [];
      return firstRoundMatches.length * 150;
    };
    const getMatchHeight = (roundIndex) => 150 * Math.pow(2, roundIndex);
    const getConnectorHeight = (roundIndex) => getMatchHeight(roundIndex) / 2;

    // Winners rounds only
    const winnersRounds = unifiedRounds.filter(r => r.bracketType === 'winners');
    // Losers rounds only
    const losersRounds = unifiedRounds.filter(r => r.bracketType === 'losers');

    return (
      <>
        {/* Winners Bracket */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4 text-green-700">Winners Bracket</h2>
          <div className="rounded-2xl shadow-xl bg-white border border-gray-100 w-full mx-auto">
            <div className="overflow-x-auto">
              <div className="sticky top-0 grid gap-8 mb-8 z-10" style={{
                gridTemplateColumns: `repeat(${winnersRounds.length}, minmax(280px, 1fr))`,
                background: 'linear-gradient(to right, #95C11F, #86ae1b)',
                borderTopLeftRadius: '1rem',
                borderTopRightRadius: '1rem',
                minWidth: winnersRounds.length > 4 ? `${winnersRounds.length * 300}px` : '100%',
                width: 'fit-content',
                maxWidth: '100%'
              }}>
                {winnersRounds.map((round, index) => (
                  <div key={round.key || index} className="text-white py-4 px-6 text-center font-semibold text-lg">
                    {round.name}
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-start gap-8 p-8 relative" style={{
                minWidth: winnersRounds.length > 4 ? `${winnersRounds.length * 300}px` : '100%',
                width: 'fit-content',
                maxWidth: '100%'
              }}>
                {winnersRounds.map((round, roundIndex) => {
                  const isLastRound = roundIndex === winnersRounds.length - 1;
                  const columnHeight = getWinnersColumnHeight();
                  const matchHeight = getMatchHeight(roundIndex);
                  const connectorHeight = getConnectorHeight(roundIndex);
                  return (
                    <div
                      key={round.key}
                      className={`relative flex-1 flex flex-col items-center ${
                        roundIndex % 2 === 0 ? 'bg-gray-50/80' : 'bg-white'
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
                        {matchesByUnifiedRound[round.key]?.map((match, index) => (
                          <div
                            key={match.matchNumber}
                            className="flex justify-center items-center relative"
                            style={{ height: `${matchHeight}px` }}
                          >
                            <div className="relative">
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
                              <MatchBox {...match} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        {/* Losers Bracket */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4 text-red-700">Losers Bracket</h2>
          <div className="rounded-2xl shadow-xl bg-white border border-gray-100 w-full mx-auto">
            {/* Fixed size for the bracket as per user request */}
            <div className="overflow-x-auto overflow-y-auto" style={{ width: '1371.2px', height: '734.4px' }}>
              <div className="sticky top-0 grid gap-8 mb-8 z-10" style={{
                gridTemplateColumns: `repeat(${losersRounds.length}, minmax(280px, 1fr))`,
                background: 'linear-gradient(to right, #e11d48, #f87171)',
                borderTopLeftRadius: '1rem',
                borderTopRightRadius: '1rem',
                minWidth: losersRounds.length > 4 ? `${losersRounds.length * 300}px` : '100%',
                width: 'fit-content',
                maxWidth: '100%'
              }}>
                {losersRounds.map((round, index) => (
                  <div key={round.key || index} className="text-white py-4 px-6 text-center font-semibold text-lg">
                    {round.name}
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-start gap-8 p-8 relative" style={{
                minWidth: losersRounds.length > 4 ? `${losersRounds.length * 300}px` : '100%',
                width: 'fit-content',
                maxWidth: '100%'
              }}>
                {losersRounds.map((round, roundIndex) => {
                  const isLastRound = roundIndex === losersRounds.length - 1;
                  const matchHeight = getMatchHeight(roundIndex);
                  const connectorHeight = getConnectorHeight(roundIndex);
                  // Only render real matches (filter out undefined/null)
                  const matches = (matchesByUnifiedRound[round.key] || []).filter(Boolean);
                  return (
                    <div
                      key={round.key}
                      className={`relative flex-1 flex flex-col items-center ${
                        roundIndex % 2 === 0 ? 'bg-red-50/80' : 'bg-white'
                      } ${!isLastRound ? 'border-r border-gray-100' : ''} ${
                        roundIndex === 0 ? 'rounded-l-2xl' : ''
                      }`}
                      style={{
                        minWidth: '280px',
                        maxWidth: '300px',
                        background: roundIndex % 2 === 0
                          ? 'linear-gradient(to bottom, rgba(254, 226, 226, 0.8), rgba(254, 242, 242, 0.8))'
                          : 'linear-gradient(to bottom, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0.95))'
                      }}
                    >
                      <div className="flex flex-col w-full">
                        {matches.map((match, index) => {
                          // Only show connector if both teams are not BYE and references are valid
                          const isRealMatch = match.team1 && match.team2 && match.team1 !== 'BYE' && match.team2 !== 'BYE' && match.team1.startsWith('Winner of Match') || match.team1.startsWith('Loser of Match');
                          const showConnector = roundIndex > 0 && isRealMatch;
                          return (
                            <div
                              key={match.matchNumber}
                              className="flex justify-center items-center relative"
                              style={{ height: `${matchHeight}px` }}
                            >
                              <div className="relative">
                                {showConnector && (
                                  <>
                                    <div className="absolute left-[-40px] w-[40px]" style={{
                                      top: '50%',
                                      transform: 'translateY(-50%)',
                                      height: `${connectorHeight}px`,
                                      borderTop: '2px solid #e11d48',
                                      borderBottom: '2px solid #e11d48',
                                      borderLeft: '2px solid #e11d48'
                                    }} />
                                    <div className="absolute left-[-40px] w-[2px] bg-[#e11d48]" style={{
                                      top: `-${connectorHeight / 2}px`,
                                      height: `${connectorHeight / 2}px`
                                    }} />
                                    <div className="absolute left-[-40px] w-[2px] bg-[#e11d48]" style={{
                                      bottom: `-${connectorHeight / 2}px`,
                                      height: `${connectorHeight / 2}px`
                                    }} />
                                  </>
                                )}
                                <MatchBox {...match} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        {/* Grand Final */}
        <div className="flex flex-col items-center justify-center mt-16">
          <h2 className="text-2xl font-bold mb-4 text-yellow-700">Grand Final</h2>
          <div className="rounded-2xl shadow-xl bg-white border border-gray-100 w-[320px] mx-auto">
            <div className="p-8 flex justify-center items-center">
              <MatchBox {...grandFinal} />
            </div>
          </div>
        </div>
      </>
    );
  };

  // Download PDF logic (matches SingleEliminationPage)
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
      pdf.save(`${location.state?.tournamentName || 'DoubleElimination'}-DoubleElimination.pdf`);
    } catch (error) {
      alert('Failed to generate PDF. Please try again.');
    }
  };

  // Clipboard copy logic for share modal
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      <div className="absolute top-20 left-4 z-20">
        <BackArrow onClick={() => window.history.back()} />
      </div>
      <div className="container mx-auto px-4 py-8">
        <div ref={contentRef} className="pt-20">
          {/* Tournament Info Section (Single Elimination style) */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1/3 h-full opacity-5 pointer-events-none select-none">
              <Trophy size={300} className="transform rotate-12" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Tournament Name</label>
                <div className="text-2xl font-bold text-gray-800">{location.state?.tournamentName || 'Tournament Name'}</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Sport</label>
                <div className="text-2xl font-bold text-gray-800">{location.state?.sport || 'Sport'}</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Fixture Type</label>
                <div className="text-2xl font-bold text-gray-800">Double Elimination</div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-8">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Number of Players</label>
                <div className="text-2xl font-bold text-gray-800">{players.length}</div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-500">Seeds</label>
                <div className="text-2xl font-bold text-gray-800">No</div>
              </div>
              <div className="col-span-2 flex justify-end items-end gap-4 mt-4 md:mt-0">
                <button
                  className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#95C11F] text-[#95C11F] rounded-xl font-semibold hover:bg-[#95C11F] hover:text-white transition-all duration-300 shadow-sm hover:shadow-md"
                  onClick={() => setIsShareModalOpen(true)}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 12v.01M12 4v.01M20 12v.01M12 20v.01M8.464 8.464l.01.01M15.536 8.464l.01.01M15.536 15.536l.01.01M8.464 15.536l.01.01" /></svg>
                  Share
                </button>
                <button
                  className="flex items-center gap-2 px-6 py-3 bg-[#95C11F] text-white rounded-xl font-semibold hover:bg-[#86ae1b] transition-all duration-300 shadow-md hover:shadow-lg"
                  onClick={handleDownloadPDF}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 4v12" /></svg>
                  Download PDF
                </button>
              </div>
            </div>
          </div>
          {/* Share Modal (with copy link) */}
          {isShareModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl shadow-2xl p-8 min-w-[320px] max-w-[90vw]">
                <div className="text-lg font-bold mb-4">Share Bracket</div>
                <div className="mb-4 text-gray-600">Copy the link below to share this bracket:</div>
                <div className="bg-gray-100 rounded-lg px-4 py-2 mb-4 text-gray-800 select-all break-all">{window.location.href}</div>
                <div className="flex gap-4">
                  <button
                    className="px-6 py-2 bg-[#95C11F] text-white rounded-lg font-semibold hover:bg-[#86ae1b] transition-all duration-300"
                    onClick={handleCopyLink}
                  >
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>
                  <button
                    className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
                    onClick={() => setIsShareModalOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tournament Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">{players.length}</div>
              <div className="text-sm font-medium text-gray-600">Total Players</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">{totalRounds}</div>
              <div className="text-sm font-medium text-gray-600">Total Rounds</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">{totalMatches}</div>
              <div className="text-sm font-medium text-gray-600">Total Matches</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#95C11F] opacity-5 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-3xl font-bold text-[#95C11F] mb-2">{bracket.losers.length}</div>
              <div className="text-sm font-medium text-gray-600">Losers Rounds</div>
            </div>
          </div>

          {/* Stacked Bracket Sections */}
          {renderStackedBrackets()}
        </div>
      </div>
      <div className="w-full mt-auto">
        <Footer />
      </div>
      {/* Floating Generate Final Fixtures Button */}
      <button
        className="fixed bottom-8 right-8 flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-2xl font-bold text-xl shadow-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 z-50"
        onClick={() => {
          // Prepare tournament data for navigation
          const tournamentData = {
            ...location.state,
            players,
            fixtureType: 'Double Elimination',
            tournamentName: location.state?.tournamentName || 'Tournament',
            matches: matchesByUnifiedRound,
          };
          navigate('/double-elimination-final-fixtures', { state: tournamentData });
        }}
      >
        <Trophy className="w-7 h-7" />
        Generate Final Fixtures
      </button>
    </div>
  );
}

export default DoubleEliminationPage;
