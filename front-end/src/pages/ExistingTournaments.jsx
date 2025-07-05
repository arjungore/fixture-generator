import React, { useState, useEffect } from 'react';
import { Search, Filter, Calendar, Users, Trophy, MapPin, Eye, Star, ChevronDown, Award, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// AnimatedButton component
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

// Sample multi-sport tournament data
const sampleTournaments = [
  {
    id: 1,
    name: "Khelo India Youth Games 2025",
    organizer: "Ministry of Youth Affairs & Sports",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=300&fit=crop",
    gradient: "from-orange-400 via-red-500 to-pink-500",
    startDate: "2025-07-15",
    endDate: "2025-07-30",
    location: "Mumbai, Maharashtra",
    totalSports: 25,
    totalParticipants: 8500,
    ageGroup: "Under 21",
    status: "Registration Open",
    prize: "₹50,00,000",
    description: "India's premier youth multi-sport event featuring 25+ sports disciplines",
    featured: true,
    sportsCategories: ["Cricket", "Football", "Basketball", "Tennis", "Swimming", "Athletics", "Badminton", "Volleyball", "Boxing", "Wrestling"]
  },
  {
    id: 2,
    name: "National Games 2025",
    organizer: "Indian Olympic Association",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
    gradient: "from-blue-500 via-purple-500 to-indigo-600",
    startDate: "2025-08-01",
    endDate: "2025-08-20",
    location: "New Delhi",
    totalSports: 35,
    totalParticipants: 12000,
    ageGroup: "Open",
    status: "Registration Open",
    prize: "₹1,00,00,000",
    description: "India's largest multi-sport event with 35+ sports disciplines",
    featured: true,
    sportsCategories: ["Cricket", "Football", "Basketball", "Tennis", "Swimming", "Athletics", "Badminton", "Volleyball", "Boxing", "Wrestling", "Hockey", "Cycling"]
  },
  {
    id: 3,
    name: "Inter-State Championship 2025",
    organizer: "Sports Authority of India",
    image: "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=400&h=300&fit=crop",
    gradient: "from-green-400 via-blue-500 to-purple-600",
    startDate: "2025-09-01",
    endDate: "2025-09-15",
    location: "Bangalore, Karnataka",
    totalSports: 18,
    totalParticipants: 6000,
    ageGroup: "Senior",
    status: "Registration Open",
    prize: "₹25,00,000",
    description: "State-level multi-sport championship across 18 disciplines",
    featured: false,
    sportsCategories: ["Cricket", "Football", "Basketball", "Tennis", "Swimming", "Athletics", "Badminton", "Volleyball"]
  },
  {
    id: 4,
    name: "University Games 2025",
    organizer: "Association of Indian Universities",
    image: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=400&h=300&fit=crop",
    gradient: "from-purple-500 via-pink-500 to-red-500",
    startDate: "2025-10-01",
    endDate: "2025-10-12",
    location: "Pune, Maharashtra",
    totalSports: 22,
    totalParticipants: 5500,
    ageGroup: "18-25",
    status: "Registration Closed",
    prize: "₹15,00,000",
    description: "Inter-university multi-sport championship for students",
    featured: false,
    sportsCategories: ["Cricket", "Football", "Basketball", "Tennis", "Swimming", "Athletics", "Badminton", "Volleyball", "Chess", "Table Tennis"]
  },
  {
    id: 5,
    name: "Corporate Sports League",
    organizer: "Corporate Sports Federation",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop",
    gradient: "from-cyan-400 via-blue-500 to-indigo-600",
    startDate: "2025-11-01",
    endDate: "2025-11-10",
    location: "Chennai, Tamil Nadu",
    totalSports: 15,
    totalParticipants: 3000,
    ageGroup: "Corporate",
    status: "Registration Open",
    prize: "₹10,00,000",
    description: "Multi-sport tournament for corporate teams",
    featured: false,
    sportsCategories: ["Cricket", "Football", "Basketball", "Tennis", "Badminton", "Volleyball", "Chess", "Table Tennis"]
  },
  {
    id: 6,
    name: "School Sports Festival",
    organizer: "Central Board of Secondary Education",
    image: "https://images.unsplash.com/photo-1594736797933-d0d6e3fb2d80?w=400&h=300&fit=crop",
    gradient: "from-yellow-400 via-orange-500 to-red-500",
    startDate: "2025-12-01",
    endDate: "2025-12-08",
    location: "Hyderabad, Telangana",
    totalSports: 20,
    totalParticipants: 4000,
    ageGroup: "Under 18",
    status: "Registration Open",
    prize: "₹8,00,000",
    description: "National level school sports championship",
    featured: false,
    sportsCategories: ["Cricket", "Football", "Basketball", "Tennis", "Swimming", "Athletics", "Badminton", "Volleyball", "Chess"]
  }
];

const ExistingTournaments = () => {
  const [tournaments, setTournaments] = useState(sampleTournaments);
  const [filteredTournaments, setFilteredTournaments] = useState(sampleTournaments);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const statuses = ['All', 'Registration Open', 'Registration Closed', 'Ongoing', 'Completed'];
  const ageGroups = ['All', 'Under 18', 'Under 21', 'Senior', 'Open', 'Corporate', '18-25'];

  // Filter and search functionality
  useEffect(() => {
    let filtered = tournaments;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(tournament =>
        tournament.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tournament.organizer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tournament.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (selectedStatus !== 'All') {
      filtered = filtered.filter(tournament => tournament.status === selectedStatus);
    }

    // Age Group filter
    if (selectedAgeGroup !== 'All') {
      filtered = filtered.filter(tournament => tournament.ageGroup === selectedAgeGroup);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.startDate) - new Date(b.startDate);
        case 'name':
          return a.name.localeCompare(b.name);
        case 'participants':
          return b.totalParticipants - a.totalParticipants;
        case 'prize':
          return parseInt(b.prize.replace(/[^0-9]/g, '')) - parseInt(a.prize.replace(/[^0-9]/g, ''));
        default:
          return 0;
      }
    });

    setFilteredTournaments(filtered);
  }, [searchTerm, selectedStatus, selectedAgeGroup, sortBy, tournaments]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Registration Open':
        return 'bg-green-500';
      case 'Registration Closed':
        return 'bg-red-500';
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

  const handleViewTournament = (tournamentId) => {
    navigate(`/tournaments/${tournamentId}`);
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

        {/* Main Content */}
        <main className="w-full flex-1 px-4 lg:px-8 py-8">
          {/* Page Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              MY TOURNAMENTS
            </h1>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Explore exciting multi-sport tournaments organized by various federations and institutions
            </p>
          </div>

          {/* Search and Filter Section */}
          <div className="bg-black/30 backdrop-blur-sm rounded-xl p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-4 items-center lg:items-stretch">
              {/* Search Bar */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search tournaments..."
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg hover:bg-gray-700/50 transition-colors"
              >
                <Filter size={20} />
                Filters
                <ChevronDown className={`transform transition-transform ${showFilters ? 'rotate-180' : ''}`} size={16} />
              </button>

              {/* Sort Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="date">Sort by Date</option>
                <option value="name">Sort by Name</option>
                <option value="participants">Sort by Participants</option>
                <option value="prize">Sort by Prize</option>
              </select>

              {/* Add Tournament Button (Animated, right aligned) */}
              <div className="flex-1 flex justify-end">
                <AnimatedButton
                  color="green"
                  onClick={() => navigate('/create-tournament')}
                >
                  Add Tournament
                </AnimatedButton>
              </div>
            </div>

            {/* Filter Options */}
            {showFilters && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {statuses.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Age Group</label>
                  <select
                    value={selectedAgeGroup}
                    onChange={(e) => setSelectedAgeGroup(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {ageGroups.map(ageGroup => (
                      <option key={ageGroup} value={ageGroup}>{ageGroup}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Tournament Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map(tournament => (
              <div
                key={tournament.id}
                className="bg-black/30 backdrop-blur-sm rounded-xl overflow-hidden hover:bg-black/40 transition-all duration-300 group shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
              >
                {/* Tournament Image */}
                <div className="relative h-48 overflow-hidden">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                    style={{ backgroundImage: `url(${tournament.image})` }}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-br ${tournament.gradient} opacity-80`} />
                  
                  {/* Featured Badge */}
                  {tournament.featured && (
                    <div className="absolute top-4 left-4 bg-yellow-500 text-black px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                      <Star size={14} />
                      Featured
                    </div>
                  )}
                  
                  {/* Status Badge */}
                  <div className={`absolute top-4 right-4 ${getStatusColor(tournament.status)} text-white px-3 py-1 rounded-full text-sm font-bold`}>
                    {tournament.status}
                  </div>

                  {/* Sports Count */}
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-bold">
                    {tournament.totalSports} Sports
                  </div>
                </div>

                {/* Tournament Details */}
                <div className="p-6">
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
                      <span>{tournament.totalParticipants.toLocaleString()} participants</span>
                    </div>
                  </div>

                  <p className="text-gray-400 text-sm mb-4">
                    {tournament.description}
                  </p>

                  <div className="flex items-center justify-between mb-4">
                    <div className="text-green-400 font-bold text-lg">
                      Prize Pool: {tournament.prize}
                    </div>
                  </div>

                  {/* Popular Sports Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {tournament.sportsCategories.slice(0, 4).map((sport, index) => (
                      <span
                        key={index}
                        className="bg-gray-700/50 text-gray-300 px-2 py-1 rounded text-xs"
                      >
                        {sport}
                      </span>
                    ))}
                    {tournament.sportsCategories.length > 4 && (
                      <span className="bg-gray-700/50 text-gray-300 px-2 py-1 rounded text-xs">
                        +{tournament.sportsCategories.length - 4} more
                      </span>
                    )}
                  </div>

                  {/* Action Button */}
                  <AnimatedButton
                    color="blue"
                    onClick={() => handleViewTournament(tournament.id)}
                    className="w-full flex items-center justify-center gap-2"
                  >
                    View Sports & Details
                  </AnimatedButton>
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
                  setSelectedStatus('All');
                  setSelectedAgeGroup('All');
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default ExistingTournaments;