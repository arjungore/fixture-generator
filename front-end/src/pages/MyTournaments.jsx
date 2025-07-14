import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { Search, Filter, Calendar, Users, Trophy, MapPin, Eye, Star, ChevronDown, Award, Plus, Edit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AnimatedButton from '../components/AnimatedButton';
import BackArrow from '../components/BackArrow';

const MyTournaments = () => {
  const [tournaments, setTournaments] = useState([]);
  const [filteredTournaments, setFilteredTournaments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('date');
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  // Fetch tournaments from backend
  useEffect(() => {
    axios.get('http://localhost:5000/api/tournaments')
      .then(res => {
        setTournaments(res.data);
        setFilteredTournaments(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching tournaments:', err);
        setLoading(false);
      });
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = tournaments;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(tournament =>
        tournament.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tournament.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by selected field
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.startDate) - new Date(b.startDate);
        case 'name':
          return a.name.localeCompare(b.name);
        case 'participants':
          return b.totalParticipants - a.totalParticipants;
        default:
          return 0;
      }
    });

    // Then sort by status: Ongoing > Upcoming > Completed
    const statusOrder = { 'Ongoing': 0, 'Upcoming': 1, 'Completed': 2 };
    filtered.sort((a, b) => {
      const statusA = getStatus(a.startDate, a.endDate);
      const statusB = getStatus(b.startDate, b.endDate);
      return statusOrder[statusA] - statusOrder[statusB];
    });

    setFilteredTournaments(filtered);
  }, [searchTerm, sortBy, tournaments]);

  // Helper to calculate status
  const getStatus = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (now < start) return 'Upcoming';
    if (now > end) return 'Completed';
    return 'Ongoing';
  };

  // Helper to get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Upcoming':
        return 'bg-blue-500';
      case 'Ongoing':
        return 'bg-yellow-500';
      case 'Completed':
        return 'bg-gray-500';
      default:
        return 'bg-blue-500';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="w-full min-h-screen relative text-white">
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      
      <div className="relative z-10 w-full min-h-screen flex flex-col pt-16">
        {/* Header */}
        <Navbar />
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/')} />
        </div>

        {/* Main Content */}
        <main className="w-full flex-1 px-4 lg:px-8 py-8">
          {/* Page Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              MY TOURNAMENTS
            </h1>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Explore your tournaments
            </p>
          </div>

          {/* If no tournaments at all, show empty state */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="text-2xl text-gray-300 mb-6 font-semibold">Loading tournaments...</div>
            </div>
          ) : tournaments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="text-2xl text-gray-300 mb-6 font-semibold">No tournaments created yet!</div>
              <AnimatedButton color="green" onClick={() => navigate('/create-tournament')}>
                CREATE TOURNAMENT
              </AnimatedButton>
            </div>
          ) : (
            <>
              {/* Search and Sort Section */}
              <div className="w-full flex justify-center mb-8">
                <div className="relative flex-1 max-w-2xl">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search tournaments..."
                    className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Tournament Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTournaments.map(tournament => (
                  <div
                    key={tournament._id}
                    className="bg-black/30 backdrop-blur-sm rounded-xl overflow-hidden hover:bg-black/40 transition-all duration-300 group shadow-xl hover:shadow-2xl transform hover:-translate-y-1 flex flex-col min-h-[420px]"
                  >
                    {/* Tournament Image */}
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={tournament.image}
                        alt={tournament.name}
                        className="w-full h-full object-cover object-center"
                      />
                      {/* Status Badge */}
                      <div className={`absolute top-4 left-4 ${getStatusColor(getStatus(tournament.startDate, tournament.endDate))} text-white px-3 py-1 rounded-full text-sm font-bold shadow`}>
                        {getStatus(tournament.startDate, tournament.endDate)}
                      </div>
                      {/* Edit Button */}
                      <button
                        className="absolute top-4 right-4 bg-gray-800/70 hover:bg-gray-700 text-white p-2 rounded-full shadow transition-colors"
                        onClick={() => {}}
                        title="Edit Tournament"
                      >
                        <Edit size={18} />
                      </button>
                    </div>
                    {/* Tournament Details */}
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="text-xl font-bold mb-2 text-white group-hover:text-green-400 transition-colors">
                        {tournament.name}
                      </h3>
                      <div className="space-y-2 text-gray-300 text-sm mb-4">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-blue-400" />
                          <span>{formatDate(tournament.startDate)} - {formatDate(tournament.endDate)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-red-400" />
                          <span>{tournament.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-purple-400" />
                          <span>{tournament.totalParticipants?.toLocaleString()} participants</span>
                        </div>
                        {tournament.selectedSports && tournament.selectedSports.length > 0 && (
                          <div className="flex items-center gap-2">
                            {[...new Set(tournament.selectedSports)].map((sport, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <Trophy size={16} className="text-yellow-400" />
                                <span>{sport}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="mt-auto pt-4">
                        <button
                          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-full transition-colors text-center"
                          onClick={() => navigate(`/multi-sports/${tournament._id}`)}
                        >
                          View Sports & Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* No Results Message */}
              {filteredTournaments.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-lg mb-4">No tournaments found matching your criteria</div>
                  <button
                    onClick={() => {
                      setSearchTerm('');
                    }}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
                  >
                    Clear Search
                  </button>
                </div>
              )}
            </>
          )}
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default MyTournaments;