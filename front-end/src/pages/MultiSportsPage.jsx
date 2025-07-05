import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Users, Trophy, Clock, Award, Star, Eye, UserPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// Sample tournament data with sports details
const tournamentSportsData = {
  1: {
    tournament: {
      name: "Khelo India Youth Games 2025",
      organizer: "Ministry of Youth Affairs & Sports",
      startDate: "2025-07-15",
      endDate: "2025-07-30",
      location: "Mumbai, Maharashtra",
      totalParticipants: 8500,
      ageGroup: "Under 21",
      status: "Registration Open",
      prize: "₹50,00,000",
      description: "India's premier youth multi-sport event featuring 25+ sports disciplines",
      image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1920&h=600&fit=crop"
    },
    sports: [
      {
        id: 1,
        name: "Cricket",
        image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=400&h=300&fit=crop",
        gradient: "from-orange-400 via-red-500 to-pink-500",
        venue: "Wankhede Stadium",
        startDate: "2025-07-16",
        endDate: "2025-07-25",
        maxTeams: 16,
        registeredTeams: 14,
        prizePool: "₹5,00,000",
        format: "T20 Tournament",
        status: "Registration Open",
        featured: true
      },
      {
        id: 2,
        name: "Football",
        image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop",
        gradient: "from-blue-500 via-purple-500 to-red-500",
        venue: "DY Patil Stadium",
        startDate: "2025-07-17",
        endDate: "2025-07-28",
        maxTeams: 20,
        registeredTeams: 18,
        prizePool: "₹4,00,000",
        format: "11-a-side League",
        status: "Registration Open",
        featured: true
      },
      {
        id: 3,
        name: "Basketball",
        image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=300&fit=crop",
        gradient: "from-blue-400 via-indigo-500 to-purple-600",
        venue: "NSCI Basketball Court",
        startDate: "2025-07-18",
        endDate: "2025-07-26",
        maxTeams: 12,
        registeredTeams: 10,
        prizePool: "₹2,50,000",
        format: "5v5 Knockout",
        status: "Registration Open",
        featured: false
      },
      {
        id: 4,
        name: "Tennis",
        image: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=400&h=300&fit=crop",
        gradient: "from-green-400 via-blue-500 to-purple-600",
        venue: "Maharashtra State Lawn Tennis Association",
        startDate: "2025-07-19",
        endDate: "2025-07-29",
        maxTeams: 32,
        registeredTeams: 28,
        prizePool: "₹3,00,000",
        format: "Singles & Doubles",
        status: "Registration Open",
        featured: false
      },
      {
        id: 5,
        name: "Swimming",
        image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=400&h=300&fit=crop",
        gradient: "from-cyan-400 via-blue-500 to-indigo-600",
        venue: "Aquatic Complex",
        startDate: "2025-07-20",
        endDate: "2025-07-27",
        maxTeams: 25,
        registeredTeams: 22,
        prizePool: "₹2,00,000",
        format: "Individual Events",
        status: "Registration Open",
        featured: false
      },
      {
        id: 6,
        name: "Athletics",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
        gradient: "from-pink-400 via-yellow-400 to-orange-500",
        venue: "Shiv Chhatrapati Sports Complex",
        startDate: "2025-07-21",
        endDate: "2025-07-30",
        maxTeams: 30,
        registeredTeams: 25,
        prizePool: "₹4,50,000",
        format: "Track & Field",
        status: "Registration Open",
        featured: true
      },
      {
        id: 7,
        name: "Badminton",
        image: "https://cdn.pixabay.com/photo/2016/05/31/23/21/badminton-1428046_1280.jpg",
        gradient: "from-green-300 via-yellow-300 to-green-500",
        venue: "Badminton Hall",
        startDate: "2025-07-22",
        endDate: "2025-07-28",
        maxTeams: 24,
        registeredTeams: 20,
        prizePool: "₹2,25,000",
        format: "Singles & Doubles",
        status: "Registration Open",
        featured: false
      },
      {
        id: 8,
        name: "Volleyball",
        image: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=400&h=300&fit=crop",
        gradient: "from-yellow-400 via-orange-500 to-red-500",
        venue: "Indoor Sports Complex",
        startDate: "2025-07-23",
        endDate: "2025-07-29",
        maxTeams: 16,
        registeredTeams: 14,
        prizePool: "₹1,75,000",
        format: "6v6 Tournament",
        status: "Registration Open",
        featured: false
      },
      {
        id: 9,
        name: "Boxing",
        image: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=400&h=300&fit=crop",
        gradient: "from-red-500 via-pink-500 to-purple-600",
        venue: "Boxing Arena",
        startDate: "2025-07-24",
        endDate: "2025-07-30",
        maxTeams: 20,
        registeredTeams: 18,
        prizePool: "₹3,25,000",
        format: "Weight Categories",
        status: "Registration Open",
        featured: false
      },
      {
        id: 10,
        name: "Wrestling",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
        gradient: "from-purple-500 via-red-500 to-pink-500",
        venue: "Wrestling Mat",
        startDate: "2025-07-25",
        endDate: "2025-07-30",
        maxTeams: 18,
        registeredTeams: 16,
        prizePool: "₹2,75,000",
        format: "Weight Categories",
        status: "Registration Open",
        featured: false
      }
    ]
  }
  // Add more tournaments as needed
};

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
  const [tournamentData, setTournamentData] = useState(null);
  const [filteredSports, setFilteredSports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    // Fetch tournament data (replace with actual API call)
    const data = tournamentSportsData[parseInt(tournamentId)];
    if (data) {
      setTournamentData(data);
      setFilteredSports(data.sports);
    }
  }, [tournamentId]);

  useEffect(() => {
    if (!tournamentData) return;

    let filtered = tournamentData.sports;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(sport =>
        sport.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sport.venue.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (selectedStatus !== 'All') {
      filtered = filtered.filter(sport => sport.status === selectedStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'date':
          return new Date(a.startDate) - new Date(b.startDate);
        case 'teams':
          return b.registeredTeams - a.registeredTeams;
        case 'prize':
          return parseInt(b.prizePool.replace(/[^0-9]/g, '')) - parseInt(a.prizePool.replace(/[^0-9]/g, ''));
        default:
          return 0;
      }
    });

    setFilteredSports(filtered);
  }, [searchTerm, selectedStatus, sortBy, tournamentData]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleSportClick = (sportId) => {
    navigate(`/tournaments/${tournamentId}/sports/${sportId}`);
  };

  const handleRegisterClick = (sportId) => {
    navigate(`/tournaments/${tournamentId}/sports/${sportId}/register`);
  };

  if (!tournamentData) {
    return (
      <div className="min-h-screen w-full relative text-white">
        {/* Stadium Background */}
        <div
          className="fixed inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
          }}
        />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-200">Loading tournament details...</p>
          </div>
        </div>
      </div>
    );
  }

  const { tournament } = tournamentData;

  return (
    <div className="w-full min-h-screen relative text-white">
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      <div className="relative z-10 w-full min-h-screen flex flex-col">
        <Navbar />

        {/* Title Section */}
        <div className="max-w-4xl mx-auto px-4 pt-12 pb-4 text-center">
          <button
            onClick={() => navigate('/tournaments')}
            className="flex items-center text-white hover:text-blue-200 transition-colors mb-4 mx-auto"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Tournaments
          </button>
          <h1 className="text-4xl md:text-5xl font-bold mb-2">{tournament.name}</h1>
          <p className="text-lg mb-4 max-w-2xl mx-auto">{tournament.description}</p>
          {/* Tournament Image Below Title */}
          <div className="flex justify-center mb-6">
            <img
              src={tournament.image}
              alt={tournament.name}
              className="rounded-xl shadow-lg max-h-64 object-cover w-full max-w-2xl"
              style={{ border: "4px solid #222" }}
            />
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
              {tournament.totalParticipants.toLocaleString()} Participants
            </div>
            <div className="flex items-center">
              <Trophy className="w-4 h-4 mr-2" />
              {tournament.prize} Prize Pool
            </div>
          </div>
        </div>

        {/* Tournament Info Cards - Dark Theme */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Remove the old info cards and replace with nothing */}
          </div>
        </div>

        {/* Filters and Search */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <div className="bg-black/30 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-700">
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="flex-1 min-w-64">
                <input
                  type="text"
                  placeholder="Search sports or venues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 bg-black/60 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-4">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-4 py-2 bg-black/60 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="All">All Status</option>
                  <option value="Registration Open">Registration Open</option>
                  <option value="Registration Closed">Registration Closed</option>
                  <option value="Ongoing">Ongoing</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 bg-black/60 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="name">Sort by Name</option>
                  <option value="date">Sort by Date</option>
                  <option value="teams">Sort by Teams</option>
                  <option value="prize">Sort by Prize</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Sports Grid - Dark Theme */}
        <div className="w-full px-0 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-10 px-2 sm:px-8 xl:px-16 2xl:px-32">
            {filteredSports.map((sport) => (
              <div key={sport.id} className="bg-black/60 rounded-2xl shadow-2xl overflow-hidden hover:shadow-3xl transition-shadow duration-300 border border-gray-700 min-h-[480px]">
                <div className="relative">
                  <img 
                    src={sport.image} 
                    alt={sport.name}
                    className="w-full h-64 object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${sport.gradient} opacity-70`}></div>
                  <div className="absolute top-4 right-4">
                    {sport.featured && (
                      <div className="bg-yellow-400 text-black px-2 py-1 rounded-full text-xs font-semibold flex items-center">
                        <Star className="w-3 h-3 mr-1" />
                        Featured
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="text-3xl font-bold mb-1">{sport.name}</h3>
                    <p className="text-base opacity-90">{sport.format}</p>
                  </div>
                </div>
                <div className="p-8">
                  {/* Replace info section with the four tournament details */}
                  <div className="space-y-4 mb-8">
                    <div className="flex items-center text-gray-300">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-base">{formatDate(sport.startDate)} - {formatDate(sport.endDate)}</span>
                    </div>
                    <div className="flex items-center text-gray-300">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span className="text-base">{sport.venue}</span>
                    </div>
                    <div className="flex items-center text-gray-300">
                      <Users className="w-4 h-4 mr-2" />
                      <span className="text-base">{sport.registeredTeams}/{sport.maxTeams} Teams</span>
                    </div>
                    <div className="flex items-center text-gray-300">
                      <Trophy className="w-4 h-4 mr-2" />
                      <span className="text-base">{sport.prizePool}</span>
                    </div>
                  </div>
                  {/* Fixture Type Line */}
                  <div className="flex items-center mb-6">
                    <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-900 text-blue-300">
                      {sport.name === "Cricket"
                        ? "Fixture: Round Robin"
                        : sport.name === "Football"
                        ? "Fixture: Knockouts"
                        : sport.name === "Basketball"
                        ? "Fixture: League + Knockouts"
                        : sport.name === "Tennis"
                        ? "Fixture: Knockouts"
                        : sport.name === "Swimming"
                        ? "Fixture: Timed Finals"
                        : sport.name === "Athletics"
                        ? "Fixture: Heats & Finals"
                        : sport.name === "Badminton"
                        ? "Fixture: Knockouts"
                        : sport.name === "Volleyball"
                        ? "Fixture: League + Knockouts"
                        : sport.name === "Boxing"
                        ? "Fixture: Knockouts"
                        : sport.name === "Wrestling"
                        ? "Fixture: Knockouts"
                        : "Fixture: To Be Announced"}
                    </span>
                  </div>
                  {/* View Button Only */}
                  <div className="flex w-full mt-2">
                    <AnimatedButton
                      color="green"
                      onClick={() => handleSportClick(sport.id)}
                      className="w-full"
                    >
                      View Details
                    </AnimatedButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filteredSports.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">🏆</div>
              <h3 className="text-xl font-semibold text-gray-200 mb-2">No sports found</h3>
              <p className="text-gray-300">Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default MultiSportsPage;