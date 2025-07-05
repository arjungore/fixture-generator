import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Share2, Download } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MatchBox = ({ match, isWinnerBox = false }) => {
  return (
    <div className="bg-black rounded-lg overflow-hidden w-[280px] shadow-lg">
      <div className="bg-black px-3 py-2 text-white text-sm">
        {match.title}
      </div>
      <div className="bg-white rounded-b-lg">
        {match.participants.map((participant, index) => (
          <div 
            key={index}
            className="flex items-center gap-3 p-3 border-b last:border-b-0 border-gray-200"
          >
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <img 
                src={participant.avatar || '/default-avatar.png'} 
                alt="" 
                className="w-6 h-6"
              />
            </div>
            <span className="text-gray-800 flex-1">{participant.name}</span>
            {!isWinnerBox && (
              <button className="w-6 h-6 rounded-full border-2 border-gray-300 hover:border-green-500 transition-colors" />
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

  // Tournament details from location state or default values
  const {
    tournamentName = 'Tournament Name',
    sport = 'Sport',
    fixtureType = 'Single Elimination',
    numberOfPlayers = '16',
    seeds = 'No',
    matches = []
  } = location.state || {};

  const handleShare = () => {
    // Implement share functionality
    console.log('Share clicked');
  };

  const handleDownloadPDF = () => {
    // Implement PDF download
    console.log('Download PDF clicked');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 mt-20">
        {/* Tournament Info Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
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
              <label className="text-sm text-gray-600">Number of Participated Players:</label>
              <div className="font-medium">{numberOfPlayers}</div>
            </div>
            <div>
              <label className="text-sm text-gray-600">Seeds:</label>
              <div className="font-medium">{seeds}</div>
            </div>
          </div>
        </div>

        {/* Fixtures Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">FIXTURES : {fixtureType}</h2>
          <div className="flex gap-4">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow hover:bg-gray-50"
            >
              <Share2 size={18} />
              <span>SHARE</span>
            </button>
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg shadow hover:bg-gray-900"
            >
              <Download size={18} />
              <span>DOWNLOAD PDF</span>
            </button>
          </div>
        </div>

        {/* Fixtures Bracket */}
        <div className="bg-white rounded-xl p-8 shadow-md">
          {/* Round Headers */}
          <div className="grid grid-cols-4 gap-8 mb-8">
            <div className="bg-[#95C11F] text-white py-2 px-4 rounded-lg text-center font-semibold">
              Round of 16
            </div>
            <div className="bg-[#7BA817] text-white py-2 px-4 rounded-lg text-center font-semibold">
              Quarter Finals
            </div>
            <div className="bg-[#618F10] text-white py-2 px-4 rounded-lg text-center font-semibold">
              Semi Finals
            </div>
            <div className="bg-[#476608] text-white py-2 px-4 rounded-lg text-center font-semibold">
              Finals
            </div>
          </div>

          <div className="flex justify-between items-start gap-8 overflow-x-auto">
            {/* Round of 16 */}
            <div className="flex flex-col justify-between h-[1400px]">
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
            <div className="flex flex-col justify-between h-[1400px] pt-[87.5px] pb-[87.5px]">
              <MatchBox
                match={{
                  title: 'Match 9',
                  participants: [
                    { name: 'Winner of match 1' },
                    { name: 'Winner of match 2' }
                  ]
                }}
              />
              <MatchBox
                match={{
                  title: 'Match 10',
                  participants: [
                    { name: 'Winner of match 3' },
                    { name: 'Winner of match 4' }
                  ]
                }}
              />
              <MatchBox
                match={{
                  title: 'Match 11',
                  participants: [
                    { name: 'Winner of match 5' },
                    { name: 'Winner of match 6' }
                  ]
                }}
              />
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

            {/* Semi Finals */}
            <div className="flex flex-col justify-between h-[1400px] pt-[262.5px] pb-[262.5px]">
              <MatchBox
                match={{
                  title: 'Match 13',
                  participants: [
                    { name: 'Winner of match 9' },
                    { name: 'Winner of match 10' }
                  ]
                }}
              />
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

            {/* Finals */}
            <div className="flex flex-col justify-center h-[1400px]">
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

        {/* Confirm Button */}
        <div className="flex justify-end mt-8">
          <button className="px-8 py-3 bg-[#95C11F] text-white rounded-lg font-semibold hover:bg-[#86ae1b] transition-colors">
            CONFIRM
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SingleEliminationPage; 