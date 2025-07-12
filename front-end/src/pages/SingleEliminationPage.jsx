import React, { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Share2, Download } from 'lucide-react';
import Navbar from '../components/Navbar';
import ShareModal from '../components/ShareModal';
import BackArrow from '../components/BackArrow';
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
import axios from 'axios'; // Add this import

const DraggableParticipant = ({ participant, id, isDragging, justSwapped }) => {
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
  const [matches, setMatches] = useState({
    round1: [
      { title: 'Match 1', participants: [{ name: 'Participant 1' }, { name: 'Participant 2' }] },
      { title: 'Match 2', participants: [{ name: 'Participant 3' }, { name: 'Participant 4' }] },
      { title: 'Match 3', participants: [{ name: 'Participant 5' }, { name: 'Participant 6' }] },
      { title: 'Match 4', participants: [{ name: 'Participant 7' }, { name: 'Participant 8' }] },
      { title: 'Match 5', participants: [{ name: 'Participant 9' }, { name: 'Participant 10' }] },
      { title: 'Match 6', participants: [{ name: 'Participant 11' }, { name: 'Participant 12' }] },
      { title: 'Match 7', participants: [{ name: 'Participant 13' }, { name: 'Participant 14' }] },
      { title: 'Match 8', participants: [{ name: 'Participant 15' }, { name: 'Participant 16' }] }
    ],
    round2: [
      { title: 'Match 9', participants: [{ name: 'Winner of match 1' }, { name: 'Winner of match 2' }] },
      { title: 'Match 10', participants: [{ name: 'Winner of match 3' }, { name: 'Winner of match 4' }] },
      { title: 'Match 11', participants: [{ name: 'Winner of match 5' }, { name: 'Winner of match 6' }] },
      { title: 'Match 12', participants: [{ name: 'Winner of match 7' }, { name: 'Winner of match 8' }] }
    ],
    semifinals: [
      { title: 'Match 13', participants: [{ name: 'Winner of match 9' }, { name: 'Winner of match 10' }] },
      { title: 'Match 14', participants: [{ name: 'Winner of match 11' }, { name: 'Winner of match 12' }] }
    ],
    final: [
      { title: 'Final', participants: [{ name: 'Winner of match 13' }, { name: 'Winner of match 14' }] }
    ]
  });
  const [loading, setLoading] = useState(true);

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

  // Fetch fixture from backend on mount or when players/seeds change
  React.useEffect(() => {
    async function fetchFixture() {
      setLoading(true);
      try {
        const res = await axios.post('/api/generate-fixture', {
          players,
          numberOfPlayers,
          seeds,
          fixtureType
        });
        setMatches(res.data.matches); // The backend should return the fixture in the same structure
      } catch (err) {
        // Handle error (show message, fallback, etc.)
        console.error('Failed to fetch fixture', err);
      }
      setLoading(false);
    }
    fetchFixture();
  }, [players, numberOfPlayers, seeds, fixtureType]);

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

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      {/* Back Arrow */}
      <div className="absolute top-20 left-4 z-20">
        <BackArrow onClick={() => navigate('/seeding')} />
      </div>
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
                <div className="font-medium">{numberOfPlayers}</div>
              </div>
              <div>
                <label className="text-sm text-gray-600">Seeds:</label>
                <div className="font-medium">{seeds}</div>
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
            <div className="rounded-2xl shadow-md overflow-x-auto" style={{ background: 'linear-gradient(90deg, #e6efdb 0%, #f4f7f2 100%)' }}>
              {/* Round Headers */}
              <div className="grid grid-cols-4 gap-8 mb-8 rounded-t-2xl" style={{ background: '#95C11F' }}>
                <div className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">Round 1</div>
                <div className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">Quarter Finals</div>
                <div className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">Semi Finals</div>
                <div className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">Finals</div>
              </div>
              <div className="flex justify-between items-start gap-8 p-8 relative">
                {/* Round of 16 */}
                <div className="flex flex-col justify-between h-[1200px] bg-white/80 rounded-l-2xl border-r-2 border-gray-200">
                  <AnimatePresence>
                    {matches.round1.map((match, index) => (
                      <div 
                        key={index} 
                        className="flex justify-center items-center"
                        style={{
                          height: '150px'
                        }}
                      >
                        <MatchBox
                          match={match}
                          round="round1"
                          matchIndex={index}
                          swappedParticipants={swappedParticipants}
                        />
                      </div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Quarter Finals */}
                <div className="relative flex-1 flex flex-col items-center bg-[#f4f7f2] border-r-2 border-gray-200">
                  <div className="flex flex-col h-[1200px] w-full">
                    <AnimatePresence>
                      {matches.round2.map((match, index) => (
                        <div 
                          key={index} 
                          className="flex justify-center items-center relative"
                          style={{
                            height: '300px'
                          }}
                        >
                          <div className="relative">
                            {/* Left connecting lines */}
                            <div className="absolute left-[-40px] w-[40px]" style={{
                              top: '50%',
                              transform: 'translateY(-50%)',
                              height: '150px',
                              borderTop: '2px solid #95C11F',
                              borderBottom: '2px solid #95C11F',
                              borderLeft: '2px solid #95C11F'
                            }} />
                            {/* Vertical lines to previous matches */}
                            <div className="absolute left-[-40px] w-[2px] bg-[#95C11F]" style={{
                              top: '-75px',
                              height: '75px'
                            }} />
                            <div className="absolute left-[-40px] w-[2px] bg-[#95C11F]" style={{
                              bottom: '-75px',
                              height: '75px'
                            }} />
                            <MatchBox
                              match={match}
                              round="round2"
                              matchIndex={index}
                              swappedParticipants={swappedParticipants}
                            />
                          </div>
                        </div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Semi Finals */}
                <div className="relative flex-1 flex flex-col items-center bg-[#f4f7f2] border-r-2 border-gray-200">
                  <div className="flex flex-col h-[1200px] w-full">
                    <AnimatePresence>
                      {matches.semifinals.map((match, index) => (
                        <div 
                          key={index} 
                          className="flex justify-center items-center relative"
                          style={{
                            height: '600px'
                          }}
                        >
                          <div className="relative">
                            {/* Left connecting lines */}
                            <div className="absolute left-[-40px] w-[40px]" style={{
                              top: '50%',
                              transform: 'translateY(-50%)',
                              height: '300px',
                              borderTop: '2px solid #95C11F',
                              borderBottom: '2px solid #95C11F',
                              borderLeft: '2px solid #95C11F'
                            }} />
                            {/* Vertical lines to previous matches */}
                            <div className="absolute left-[-40px] w-[2px] bg-[#95C11F]" style={{
                              top: '-150px',
                              height: '150px'
                            }} />
                            <div className="absolute left-[-40px] w-[2px] bg-[#95C11F]" style={{
                              bottom: '-150px',
                              height: '150px'
                            }} />
                            <MatchBox
                              match={match}
                              round="semifinals"
                              matchIndex={index}
                              swappedParticipants={swappedParticipants}
                            />
                          </div>
                        </div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Final */}
                <div className="relative flex-1 flex flex-col items-center bg-[#f4f7f2]">
                  <div className="flex flex-col h-[1200px] w-full">
                    <AnimatePresence>
                      {matches.final.map((match, index) => (
                        <div 
                          key={index} 
                          className="flex justify-center items-center relative"
                          style={{
                            height: '1200px'
                          }}
                        >
                          <div className="relative">
                            {/* Left connecting lines */}
                            <div className="absolute left-[-40px] w-[40px]" style={{
                              top: '50%',
                              transform: 'translateY(-50%)',
                              height: '600px',
                              borderTop: '2px solid #95C11F',
                              borderBottom: '2px solid #95C11F',
                              borderLeft: '2px solid #95C11F'
                            }} />
                            {/* Vertical lines to previous matches */}
                            <div className="absolute left-[-40px] w-[2px] bg-[#95C11F]" style={{
                              top: '-300px',
                              height: '300px'
                            }} />
                            <div className="absolute left-[-40px] w-[2px] bg-[#95C11F]" style={{
                              bottom: '-300px',
                              height: '300px'
                            }} />
                            <MatchBox
                              match={match}
                              round="final"
                              matchIndex={index}
                              swappedParticipants={swappedParticipants}
                              isWinnerBox={true}
                            />
                          </div>
                        </div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

            <DragOverlay>
              {activeDragId ? (
                <div className="bg-white shadow-lg rounded-lg p-2 opacity-90">
                  {(() => {
                    const [round, matchIndex, participantIndex] = activeDragId.split('-');
                    const participant = matches[round][parseInt(matchIndex)].participants[parseInt(participantIndex)];
                    return (
                      <DraggableParticipant
                        participant={participant}
                        id={activeDragId}
                        isDragging={true}
                      />
                    );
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
                const allMatches = [
                  ...matches.round1.map((match, i) => ({
                    id: i + 1,
                    team1: match.participants[0].name,
                    team2: match.participants[1].name,
                    date: new Date(Date.now() + (i * 24 * 60 * 60 * 1000)).toISOString().split('T')[0], // Start from today, one match per day
                    time: '14:00',
                    result: 'TBD'
                  })),
                  ...matches.round2.map((match, i) => ({
                    id: matches.round1.length + i + 1,
                    team1: match.participants[0].name,
                    team2: match.participants[1].name,
                    date: new Date(Date.now() + ((matches.round1.length + i) * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
                    time: '16:30',
                    result: 'TBD'
                  })),
                  ...matches.semifinals.map((match, i) => ({
                    id: matches.round1.length + matches.round2.length + i + 1,
                    team1: match.participants[0].name,
                    team2: match.participants[1].name,
                    date: new Date(Date.now() + ((matches.round1.length + matches.round2.length + i) * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
                    time: '19:00',
                    result: 'TBD'
                  })),
                  ...matches.final.map((match, i) => ({
                    id: matches.round1.length + matches.round2.length + matches.semifinals.length + i + 1,
                    team1: match.participants[0].name,
                    team2: match.participants[1].name,
                    date: new Date(Date.now() + ((matches.round1.length + matches.round2.length + matches.semifinals.length + i) * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
                    time: '20:00',
                    result: 'TBD'
                  }))
                ];

                // Navigate to single elimination finals page with the tournament data
                navigate('/single-elimination-finals', {
                  state: {
                    tournamentName,
                    currentSport: sport,
                    matches: allMatches.map(match => ({
                      ...match,
                      round: match.id <= matches.round1.length ? 'Round 1' :
                             match.id <= matches.round1.length + matches.round2.length ? 'Quarter Finals' :
                             match.id <= matches.round1.length + matches.round2.length + matches.semifinals.length ? 'Semi Finals' :
                             'Finals'
                    }))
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