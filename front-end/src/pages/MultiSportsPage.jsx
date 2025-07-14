import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Users, Trophy } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';

function AnimatedButton({ color, children, onClick, className }) {
  const [active, setActive] = React.useState(false);

  let activeClass = "";
  let normalClass = "";
  if (color === "green") {
    // Use #7ED321 for all green button states, with black text
    activeClass = "border-2 border-[#7ED321] bg-[#7ED321]/20 text-black shadow-green-300/40";
    normalClass = "bg-[#7ED321] text-black hover:bg-[#6fc41a] active:bg-[#6fc41a] shadow-2xl hover:shadow-green-300/30";
  } else if (color === "blue") {
    activeClass = "border-2 border-blue-400 bg-blue-600/20 text-blue-400";
    normalClass = "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-2xl hover:shadow-blue-500/30";
  } else {
    activeClass = "border-2 border-gray-400 bg-gray-600/20 text-gray-400";
    normalClass = "bg-gray-400 text-white";
  }

  return (
    <button
      className={
        (active ? activeClass : normalClass) +
        " font-bold py-3 px-8 rounded-xl min-w-48 text-base transition-all duration-150 " +
        (className || "")
      }
      style={{ outline: active ? "none" : undefined }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      onMouseLeave={() => setActive(false)}
      onMouseEnter={() => setActive(true)}
      onTouchStart={() => setActive(true)}
      onTouchEnd={() => setActive(false)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

const MultiSportsPage = () => {
  const { tournamentId } = useParams();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:5000/api/tournaments/${tournamentId}`)
      .then(res => {
        if (!res.ok) throw new Error('Tournament not found');
        return res.json();
      })
      .then(data => {
        setTournament(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [tournamentId]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Helper to calculate status
  const getStatus = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (now < start) return 'Upcoming';
    if (now > end) return 'Completed';
    return 'Ongoing';
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full relative text-white">
        <div className="fixed inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')` }} />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-200">Loading tournament details...</p>
          </div>
        </div>
      </div>
    );
  }
  if (error || !tournament) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center text-white">
        <div>
          <h2 className="text-2xl font-bold mb-4">Tournament Not Found</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex flex-col relative text-white">
      <div className="fixed inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')` }} />
      <div className="relative z-10 w-full flex-1 flex flex-col min-h-screen">
        <Navbar />
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/my-tournaments')} />
        </div>
        <div className="max-w-4xl mx-auto px-4 pt-12 pb-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">{tournament.name}</h1>
          {/* Tournament Image Below Title */}
          <div className="flex justify-center mb-6">
            <img src={tournament.image} alt={tournament.name} className="rounded-xl shadow-lg max-h-64 object-cover w-full max-w-2xl" style={{ border: "4px solid #222" }} />
          </div>
          <div className="flex flex-wrap gap-6 text-sm justify-center">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              {formatDate(tournament.startDate)} - {formatDate(tournament.endDate)}
            </div>
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              {tournament.location}
            </div>
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-2" />
              {tournament.totalParticipants?.toLocaleString()} Participants
            </div>
            <div className="flex items-center">
              <span className="w-4 h-4 mr-2 inline-block bg-blue-500 rounded-full"></span>
              {getStatus(tournament.startDate, tournament.endDate)}
            </div>
          </div>
        </div>
        {/* Sports section */}
        <div className="max-w-4xl mx-auto px-4 pb-16 text-center flex-1">
          {tournament.selectedSports && tournament.selectedSports.length > 0 ? (
            <>
              <h2 className="text-2xl font-semibold text-gray-200 mb-6">Sports in this Tournament</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tournament.selectedSports.map((sport, index) => (
                  <div key={index} className="bg-gray-800/60 rounded-lg p-4 border border-gray-700">
                    <h3 className="text-lg font-semibold text-white mb-2">{sport}</h3>
                    {tournament.fixtureData && tournament.fixtureData[sport] && (
                      <div className="text-sm text-gray-300">
                        <p>Type: {tournament.fixtureData[sport].fixtureType}</p>
                        <p>Teams: {tournament.fixtureData[sport].numberOfTeams}</p>
                        <p>Match: {tournament.fixtureData[sport].matchType}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-semibold text-gray-200 mb-4">Sports for this tournament will appear here.</h2>
              <p className="text-gray-400">(No sports data available yet.)</p>
            </>
          )}
        </div>
        {/* Sticky Footer */}
        <div className="mt-auto w-full">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default MultiSportsPage;