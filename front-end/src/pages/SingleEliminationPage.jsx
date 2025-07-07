import React, { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Share2, Download } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ShareModal from '../components/ShareModal';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const MatchBox = ({ match, isWinnerBox = false }) => {
  return (
    <div className="bg-black rounded-lg overflow-hidden w-[220px] shadow-lg">
      <div className="bg-black px-3 py-2 text-white text-sm">
        {match.title}
      </div>
      <div className="bg-white rounded-b-lg">
        {match.participants.map((participant, index) => (
          <div 
            key={index}
            className="flex items-center gap-3 p-2 border-b last:border-b-0 border-gray-200"
          >
            <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
              <img 
                src={participant.avatar || '/default-avatar.png'} 
                alt="" 
                className="w-5 h-5"
              />
            </div>
            <span className="text-gray-800 flex-1 text-sm">{participant.name}</span>
            {!isWinnerBox && (
              <button className="w-5 h-5 rounded-full border-2 border-gray-300 hover:border-green-500 transition-colors" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const SingleEliminationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const contentRef = useRef(null);

  // Tournament details from location state or default values
  const {
    tournamentName = "Tournament Name",
    sport = "Sport",
    fixtureType = "Single Elimination",
    numberOfPlayers = "16",
    seeds = "No",
    players = []
  } = location.state || {};

  const handleShareClick = () => {
    setIsShareModalOpen(true);
  };

  const handleDownloadPDF = async () => {
    if (!contentRef.current) return;

    try {
      // Create canvas from the fixture content
      const canvas = await html2canvas(contentRef.current, {
        scale: 2, // Higher quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      // Calculate dimensions
      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight);
      
      // Download the PDF
      pdf.save(`${tournamentName}-${fixtureType}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        {/* Content to be captured for PDF */}
        <div ref={contentRef}>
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
                <i className="fas fa-share-alt"></i>
                Share
              </button>
              <button
                onClick={handleDownloadPDF}
                className="bg-gradient-to-r from-blue-400 to-blue-600 text-white px-6 py-2.5 rounded-md hover:from-blue-500 hover:to-blue-700 transition-all duration-200 flex items-center gap-2 shadow-md"
              >
                <i className="fas fa-download"></i>
                Download PDF
              </button>
            </div>
          </div>

          {/* Fixtures Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">FIXTURES : {fixtureType}</h2>
          </div>

          {/* Fixtures Bracket */}
          <div className="rounded-2xl shadow-md overflow-x-auto" style={{ background: 'linear-gradient(90deg, #e6efdb 0%, #f4f7f2 100%)' }}>
            {/* Round Headers */}
            <div className="grid grid-cols-4 gap-8 mb-8 rounded-t-2xl" style={{ background: '#95C11F' }}>
              <div className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">Round 1</div>
              <div className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">Round 2</div>
              <div className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">Semi - final</div>
              <div className="text-white py-2 px-4 rounded-lg text-center font-semibold bg-transparent">Final</div>
            </div>
            <div className="flex justify-between items-start gap-8 p-8">
              {/* Round of 16 */}
              <div className="flex flex-col justify-between h-[1200px] bg-white/80 rounded-l-2xl border-r-2 border-gray-200">
                <MatchBox
                  match={{
                    title: 'Match 1',
                    participants: [
                      { name: 'Participant 1' },
                      { name: 'Participant 2' }
                    ]
                  }}
                />
                <MatchBox
                  match={{
                    title: 'Match 2',
                    participants: [
                      { name: 'Participant 3' },
                      { name: 'Participant 4' }
                    ]
                  }}
                />
                <MatchBox
                  match={{
                    title: 'Match 3',
                    participants: [
                      { name: 'Participant 5' },
                      { name: 'Participant 6' }
                    ]
                  }}
                />
                <MatchBox
                  match={{
                    title: 'Match 4',
                    participants: [
                      { name: 'Participant 7' },
                      { name: 'Participant 8' }
                    ]
                  }}
                />
                <MatchBox
                  match={{
                    title: 'Match 5',
                    participants: [
                      { name: 'Participant 9' },
                      { name: 'Participant 10' }
                    ]
                  }}
                />
                <MatchBox
                  match={{
                    title: 'Match 6',
                    participants: [
                      { name: 'Participant 11' },
                      { name: 'Participant 12' }
                    ]
                  }}
                />
                <MatchBox
                  match={{
                    title: 'Match 7',
                    participants: [
                      { name: 'Participant 13' },
                      { name: 'Participant 14' }
                    ]
                  }}
                />
                <MatchBox
                  match={{
                    title: 'Match 8',
                    participants: [
                      { name: 'Participant 15' },
                      { name: 'Participant 16' }
                    ]
                  }}
                />
              </div>

              {/* Quarter Finals */}
              <div className="relative flex-1 flex flex-col items-center bg-[#f4f7f2] border-r-2 border-gray-200">
                <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between w-full h-full pointer-events-none">
                  {/* Vertical lines to connect matches visually (optional) */}
                  {/* You can add SVG or divs here if you want lines */}
                </div>
                <div className="flex flex-col justify-between h-[1200px] w-full">
                  <div className="flex justify-center items-center h-[150px] mt-[37.5px]">
                    <MatchBox
                      match={{
                        title: 'Match 9',
                        participants: [
                          { name: 'Winner of match 1' },
                          { name: 'Winner of match 2' }
                        ]
                      }}
                    />
                  </div>
                  <div className="flex justify-center items-center h-[150px] mt-[112.5px]">
                    <MatchBox
                      match={{
                        title: 'Match 10',
                        participants: [
                          { name: 'Winner of match 3' },
                          { name: 'Winner of match 4' }
                        ]
                      }}
                    />
                  </div>
                  <div className="flex justify-center items-center h-[150px] mt-[112.5px]">
                    <MatchBox
                      match={{
                        title: 'Match 11',
                        participants: [
                          { name: 'Winner of match 5' },
                          { name: 'Winner of match 6' }
                        ]
                      }}
                    />
                  </div>
                  <div className="flex justify-center items-center h-[150px] mt-[112.5px]">
                    <MatchBox
                      match={{
                        title: 'Match 12',
                        participants: [
                          { name: 'Winner of match 7' },
                          { name: 'Winner of match 8' }
                        ]
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Semi Finals */}
              <div className="relative flex-1 flex flex-col items-center bg-[#e6efdb] border-r-2 border-gray-200">
                <div className="flex flex-col justify-between h-[1200px] w-full">
                  <div className="flex justify-center items-center h-[300px] mt-[112.5px]">
                    <MatchBox
                      match={{
                        title: 'Match 13',
                        participants: [
                          { name: 'Winner of match 9' },
                          { name: 'Winner of match 10' }
                        ]
                      }}
                    />
                  </div>
                  <div className="flex justify-center items-center h-[300px] mt-[225px]">
                    <MatchBox
                      match={{
                        title: 'Match 14',
                        participants: [
                          { name: 'Winner of match 11' },
                          { name: 'Winner of match 12' }
                        ]
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Finals */}
              <div className="flex flex-col justify-center h-[1200px] bg-white/80 rounded-r-2xl">
                <div className="flex justify-center items-center h-[600px]">
                  <MatchBox
                    match={{
                      title: 'Match 15',
                      participants: [
                        { name: 'Winner of match 13' },
                        { name: 'Winner of match 14' }
                      ]
                    }}
                    isWinnerBox={true}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Confirm Button */}
          <div className="flex justify-end mt-8">
            <button className="px-8 py-3 bg-[#95C11F] text-white rounded-lg font-semibold hover:bg-[#86ae1b] transition-colors">
              CONFIRM
            </button>
          </div>
        </div>

        {/* Add ShareModal */}
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
        />
      </div>
      <Footer />
    </div>
  );
};

export default SingleEliminationPage;