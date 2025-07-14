import React from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const SingleEliminationFinals = () => {
  const location = useLocation();
  const { tournamentName, currentSport, matches } = location.state || {};

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="container mx-auto px-4 py-8 pt-20">
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">{tournamentName} - {currentSport}</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200 rounded-lg">
              <thead>
                <tr>
                  <th className="px-4 py-2 border-b">Match</th>
                  <th className="px-4 py-2 border-b">Team 1</th>
                  <th className="px-4 py-2 border-b">Team 2</th>
                  <th className="px-4 py-2 border-b">Date</th>
                  <th className="px-4 py-2 border-b">Time</th>
                  <th className="px-4 py-2 border-b">Result</th>
                  <th className="px-4 py-2 border-b">Round</th>
                </tr>
              </thead>
              <tbody>
                {matches && matches.map((match, idx) => (
                  <tr key={match.id || idx}>
                    <td className="px-4 py-2 border-b text-center">{match.id}</td>
                    <td className="px-4 py-2 border-b text-center">{match.team1}</td>
                    <td className="px-4 py-2 border-b text-center">{match.team2}</td>
                    <td className="px-4 py-2 border-b text-center">{match.date}</td>
                    <td className="px-4 py-2 border-b text-center">{match.time}</td>
                    <td className="px-4 py-2 border-b text-center">{match.result}</td>
                    <td className="px-4 py-2 border-b text-center">{match.round}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default SingleEliminationFinals;