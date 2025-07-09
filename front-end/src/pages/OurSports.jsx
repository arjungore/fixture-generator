import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Users, Trophy, Calendar, X, CheckCircle, Clock, Users2, Target } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const sportsData = [
  {
    id: 1,
    sport: 'Cricket',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=400&h=500&fit=crop',
    gradient: 'from-orange-400 via-red-500 to-pink-500',
    description: 'Experience the thrill of cricket tournaments with professional fixtures and live scoring.',
    features: ['League Format', 'Knockout Rounds', 'Live Scoring', 'Player Statistics'],
    tournaments: '150+',
    players: '2.5K+',
    duration: '2-4 weeks'
  },
  {
    id: 2,
    sport: 'Football',
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop',
    gradient: 'from-blue-500 via-purple-500 to-red-500',
    description: 'Organize football tournaments with multiple formats and real-time match updates.',
    features: ['Group Stages', 'Elimination Rounds', 'Match Highlights', 'Team Rankings'],
    tournaments: '200+',
    players: '3K+',
    duration: '3-6 weeks'
  },
  {
    id: 3,
    sport: 'Basketball',
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=500&fit=crop',
    gradient: 'from-blue-400 via-indigo-500 to-purple-600',
    description: 'Fast-paced basketball tournaments with dynamic fixtures and player performance tracking.',
    features: ['Single Elimination', 'Double Elimination', 'Player Stats', 'Team Analytics'],
    tournaments: '120+',
    players: '1.8K+',
    duration: '1-3 weeks'
  },
  {
    id: 4,
    sport: 'Tennis',
    image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=400&h=500&fit=crop',
    gradient: 'from-green-400 via-blue-500 to-purple-600',
    description: 'Professional tennis tournaments with seeding and bracket management.',
    features: ['Seeding System', 'Bracket Management', 'Match Scheduling', 'Player Rankings'],
    tournaments: '80+',
    players: '1.2K+',
    duration: '1-2 weeks'
  },
  {
    id: 5,
    sport: 'Volleyball',
    image: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=400&h=500&fit=crop',
    gradient: 'from-yellow-400 via-orange-500 to-red-500',
    description: 'Team-based volleyball tournaments with group stages and elimination rounds.',
    features: ['Group Stages', 'Playoff Rounds', 'Team Management', 'Match Results'],
    tournaments: '90+',
    players: '1.5K+',
    duration: '2-4 weeks'
  },
  {
    id: 6,
    sport: 'Swimming',
    image: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=400&h=500&fit=crop',
    gradient: 'from-cyan-400 via-blue-500 to-indigo-600',
    description: 'Aquatic sports tournaments with multiple categories and timing systems.',
    features: ['Multiple Categories', 'Timing System', 'Medal Tracking', 'Records Management'],
    tournaments: '60+',
    players: '800+',
    duration: '1-2 weeks'
  },
  {
    id: 7,
    sport: 'Boxing',
    image: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=400&h=500&fit=crop',
    gradient: 'from-red-500 via-pink-500 to-purple-600',
    description: 'Combat sports tournaments with weight categories and knockout brackets.',
    features: ['Weight Categories', 'Knockout Brackets', 'Safety Protocols', 'Match Officials'],
    tournaments: '45+',
    players: '600+',
    duration: '1-2 weeks'
  },
  {
    id: 8,
    sport: 'Badminton',
    image: 'https://cdn.pixabay.com/photo/2016/05/31/23/21/badminton-1428046_1280.jpg',
    gradient: 'from-green-300 via-yellow-300 to-green-500',
    description: 'Racket sports tournaments with singles and doubles formats.',
    features: ['Singles & Doubles', 'Seeding System', 'Match Scheduling', 'Court Management'],
    tournaments: '75+',
    players: '1K+',
    duration: '1-2 weeks'
  },
  {
    id: 9,
    sport: 'Athletics',
    image: 'https://media.assettype.com/freepressjournal/2025-05-07/t41picir/Aanchal-13.png',
    gradient: 'from-pink-400 via-yellow-400 to-orange-500',
    description: 'Track and field events with multiple disciplines and record keeping.',
    features: ['Multiple Events', 'Record Tracking', 'Timing Systems', 'Medal Ceremonies'],
    tournaments: '55+',
    players: '700+',
    duration: '1-3 weeks'
  },
  {
    id: 10,
    sport: 'Chess',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Chess_pieces_close_up.jpg/1200px-Chess_pieces_close_up.jpg',
    gradient: 'from-gray-700 via-gray-900 to-black',
    description: 'Strategic chess tournaments with rating systems and tournament formats.',
    features: ['Rating System', 'Tournament Formats', 'Match Pairing', 'Results Tracking'],
    tournaments: '40+',
    players: '500+',
    duration: '1-2 weeks'
  },
  {
    id: 11,
    sport: 'Table Tennis',
    image: 'https://media.istockphoto.com/id/1425158165/photo/table-tennis-ping-pong-paddles-and-white-ball-on-blue-board.jpg?s=612x612&w=0&k=20&c=KSdi4bEGoxdhaGMnl6CZaqTLbKbobArgrrpLem3oN98=',
    gradient: 'from-blue-300 via-pink-300 to-red-400',
    description: 'Fast-paced table tennis tournaments with multiple skill levels.',
    features: ['Skill Levels', 'Round Robin', 'Elimination Rounds', 'Match Statistics'],
    tournaments: '65+',
    players: '900+',
    duration: '1-2 weeks'
  },
  {
    id: 12,
    sport: 'Karate',
    image: 'https://media.istockphoto.com/id/171572016/photo/woman-in-silhouette-practicing-martial-arts-karate-sunset-outdoors-sky.jpg?s=612x612&w=0&k=20&c=T8FmKIdB2jcV7MF6MpnehoKCZFM5jqRyqGqUe8DfQe4=',
    gradient: 'from-yellow-400 via-red-400 to-pink-500',
    description: 'Martial arts tournaments with belt categories and scoring systems.',
    features: ['Belt Categories', 'Scoring System', 'Safety Equipment', 'Judging Panel'],
    tournaments: '35+',
    players: '400+',
    duration: '1-2 weeks'
  }
];

const fixtureTypesData = [
  {
    id: 1,
    name: 'Single Elimination',
    icon: '🏆',
    description: 'A knockout tournament format where teams/players are eliminated after a single loss.',
    details: {
      overview: 'Single elimination tournaments are the most straightforward format where participants are eliminated after their first loss. The tournament continues until only one winner remains.',
      advantages: [
        'Quick and efficient tournament completion',
        'Simple bracket structure',
        'Lower costs and time requirements',
        'Clear progression path to finals'
      ],
      disadvantages: [
        'No second chances for participants',
        'May not determine the best overall performer',
        'Early elimination of strong competitors'
      ],
      bestFor: ['Large participant pools', 'Time-constrained events', 'Simple tournament management'],
      duration: '1-2 weeks',
      participants: '8-64+',
      matches: 'Minimal (n-1 matches)'
    }
  },
  {
    id: 2,
    name: 'Double Elimination',
    icon: '🔄',
    description: 'Participants must lose twice to be eliminated, providing a second chance.',
    details: {
      overview: 'Double elimination tournaments give participants a second chance by requiring two losses for elimination. This format ensures that the best performers have multiple opportunities to reach the finals.',
      advantages: [
        'Fairer competition with second chances',
        'Better determination of overall rankings',
        'Reduces impact of unlucky early matchups',
        'More matches and engagement'
      ],
      disadvantages: [
        'Longer tournament duration',
        'More complex bracket management',
        'Higher costs and resource requirements'
      ],
      bestFor: ['Competitive events', 'Ranking determination', 'Fair competition'],
      duration: '2-4 weeks',
      participants: '8-32',
      matches: 'More matches than single elimination'
    }
  },
  {
    id: 3,
    name: 'Round Robin',
    icon: '🔄',
    description: 'Every participant plays against every other participant in the tournament.',
    details: {
      overview: 'Round robin tournaments ensure that every participant competes against every other participant. This format provides the most comprehensive evaluation of all competitors.',
      advantages: [
        'Most comprehensive evaluation of participants',
        'No elimination until final rankings',
        'Fair comparison of all competitors',
        'Clear final standings'
      ],
      disadvantages: [
        'Requires many matches',
        'Long tournament duration',
        'High resource requirements',
        'May not be practical for large groups'
      ],
      bestFor: ['Small participant groups', 'League-style competitions', 'Comprehensive evaluation'],
      duration: '3-8 weeks',
      participants: '4-12',
      matches: 'n(n-1)/2 matches'
    }
  },
  {
    id: 4,
    name: 'Group Stages + Knockout',
    icon: '🏁',
    description: 'Combines group play with elimination rounds for comprehensive tournament structure.',
    details: {
      overview: 'This hybrid format starts with group stages where participants compete within smaller groups, followed by knockout rounds featuring the top performers from each group.',
      advantages: [
        'Balances comprehensive play with efficiency',
        'Allows for seeding based on group performance',
        'Reduces early elimination of strong competitors',
        'Suitable for large participant pools'
      ],
      disadvantages: [
        'Complex tournament structure',
        'Requires careful group balancing',
        'May have uneven group difficulty'
      ],
      bestFor: ['Large tournaments', 'International competitions', 'Professional leagues'],
      duration: '4-6 weeks',
      participants: '16-64+',
      matches: 'Group matches + knockout rounds'
    }
  },
  {
    id: 5,
    name: 'Swiss System',
    icon: '♟️',
    description: 'Participants play against others with similar performance records.',
    details: {
      overview: 'The Swiss system pairs participants against others with similar win-loss records, ensuring competitive matches throughout the tournament and fair final rankings.',
      advantages: [
        'Competitive matches throughout',
        'Fair pairing system',
        'Good for ranking determination',
        'Efficient for large groups'
      ],
      disadvantages: [
        'Complex pairing algorithms',
        'May not have clear final winner',
        'Requires computer assistance for large groups'
      ],
      bestFor: ['Chess tournaments', 'Academic competitions', 'Large participant pools'],
      duration: '2-3 weeks',
      participants: '16-100+',
      matches: 'Fixed number of rounds'
    }
  },
  {
    id: 6,
    name: 'Seeded Tournament',
    icon: '🌱',
    description: 'Participants are ranked and placed strategically to avoid early strong matchups.',
    details: {
      overview: 'Seeded tournaments rank participants based on previous performance or rankings and place them strategically in the bracket to avoid early matchups between top competitors.',
      advantages: [
        'Protects top performers from early elimination',
        'Creates exciting later-round matchups',
        'Fair distribution of competition levels',
        'Rewards previous performance'
      ],
      disadvantages: [
        'Requires accurate seeding information',
        'May disadvantage unseeded participants',
        'Complex bracket setup'
      ],
      bestFor: ['Professional tournaments', 'Ranked competitions', 'Established leagues'],
      duration: '2-4 weeks',
      participants: '8-64',
      matches: 'Standard elimination format'
    }
  }
];

const OurSports = () => {
  const navigate = useNavigate();
  const [selectedFixtureType, setSelectedFixtureType] = useState(null);

  return (
    <div className="w-full min-h-screen relative text-white">
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      <div className="relative z-10 w-full min-h-screen flex flex-col pt-16">
        {/* Header */}
        <Navbar />
        
        {/* Main Content */}
        <main className="w-full flex-1">
          {/* Hero Section */}
          <div className="w-full text-center py-12 px-6">
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 drop-shadow-2xl">
              Our Sports Services
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Discover the comprehensive range of sports tournaments and services we offer. 
              From traditional sports to martial arts, we provide professional tournament management 
              for every athletic discipline.
            </p>
          </div>

          {/* Stats Section */}
          <div className="w-full bg-gradient-to-r from-gray-900/50 to-black/50 backdrop-blur-sm py-8 mb-12">
            <div className="w-full px-4 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold text-green-400 mb-2">12</div>
                  <div className="text-gray-300 text-lg">Sports Categories</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold text-blue-400 mb-2">1K+</div>
                  <div className="text-gray-300 text-lg">Active Tournaments</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold text-purple-400 mb-2">15K+</div>
                  <div className="text-gray-300 text-lg">Registered Players</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold text-yellow-400 mb-2">50+</div>
                  <div className="text-gray-300 text-lg">Tournament Formats</div>
                </div>
              </div>
            </div>
          </div>

          {/* Sports Grid */}
          <div className="w-full px-4 lg:px-8 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {sportsData.map((sport) => (
                <div
                  key={sport.id}
                  className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/80 to-black/80 backdrop-blur-sm border border-gray-700/50 hover:border-gray-500/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl"
                >
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <div
                      className="w-full h-48 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                      style={{ backgroundImage: `url(${sport.image})` }}
                    />
                    <div className={`absolute inset-0 bg-gradient-to-br ${sport.gradient} opacity-60 group-hover:opacity-70 transition-opacity duration-300`} />
                  </div>

                  {/* Content */}
                  <div className="relative p-6">
                    {/* Sport Title */}
                    <div className="mb-4">
                      <h3 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">
                        {sport.sport}
                      </h3>
                      <div className="w-12 h-1 bg-white rounded-full opacity-80 group-hover:opacity-100 group-hover:w-16 transition-all duration-300" />
                    </div>

                    {/* Description */}
                    <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                      {sport.description}
                    </p>

                    {/* Features */}
                    <div className="mb-6">
                      <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">
                        Key Features
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {sport.features.map((feature, index) => (
                          <div key={index} className="flex items-center text-xs text-gray-300">
                            <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2" />
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="text-center">
                        <div className="flex items-center justify-center mb-1">
                          <Trophy className="w-4 h-4 text-yellow-400" />
                        </div>
                        <div className="text-lg font-bold text-white">{sport.tournaments}</div>
                        <div className="text-xs text-gray-400">Tournaments</div>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center mb-1">
                          <Users className="w-4 h-4 text-blue-400" />
                        </div>
                        <div className="text-lg font-bold text-white">{sport.players}</div>
                        <div className="text-xs text-gray-400">Players</div>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center mb-1">
                          <Calendar className="w-4 h-4 text-green-400" />
                        </div>
                        <div className="text-lg font-bold text-white">{sport.duration}</div>
                        <div className="text-xs text-gray-400">Duration</div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => {
                        console.log('Button clicked for sport:', sport.sport);
                        navigate('/create-tournament', { state: { selectedSport: sport.sport } });
                      }}
                      className="relative z-20 w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg flex items-center justify-center"
                    >
                      <span>Create Tournament</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </button>
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  
                  {/* Shine Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out pointer-events-none" />
                </div>
              ))}
            </div>
          </div>

          {/* Fixture Types Section */}
          <div className="w-full px-4 lg:px-8 pb-12">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6 drop-shadow-2xl">
                Tournament Fixture Types
              </h2>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                Choose from our comprehensive range of tournament formats designed to suit different 
                participant sizes, time constraints, and competitive requirements.
              </p>
            </div>

            {/* Fixture Types Navigation */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {fixtureTypesData.map((fixtureType) => (
                <button
                  key={fixtureType.id}
                  onClick={() => setSelectedFixtureType(fixtureType)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold text-base transition-all duration-300 transform hover:scale-105 hover:shadow-xl ${
                    selectedFixtureType?.id === fixtureType.id
                      ? 'bg-green-500 text-white shadow-2xl'
                      : 'bg-gray-800/60 text-white hover:bg-gray-700/60 backdrop-blur-sm border border-gray-600/50 hover:border-gray-500/50'
                  }`}
                >
                  <span className="text-sm">{fixtureType.icon}</span>
                  <span>{fixtureType.name}</span>
                </button>
              ))}
            </div>

            {/* Fixture Type Details Modal */}
            {selectedFixtureType && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-sm rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-700/50">
                  {/* Header */}
                  <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{selectedFixtureType.icon}</span>
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-1">{selectedFixtureType.name}</h3>
                        <p className="text-gray-300 text-sm leading-relaxed">{selectedFixtureType.description}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedFixtureType(null)}
                      className="text-gray-400 hover:text-white transition-colors duration-300"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Overview */}
                    <div className="mb-8">
                      <h4 className="text-xl font-bold text-white mb-4 flex items-center">
                        <Target className="w-5 h-5 mr-2 text-green-400" />
                        Overview
                      </h4>
                      <p className="text-gray-300 leading-relaxed">
                        {selectedFixtureType.details.overview}
                      </p>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                        <div className="flex items-center mb-2">
                          <Clock className="w-5 h-5 text-blue-400 mr-2" />
                          <span className="text-white font-semibold">Duration</span>
                        </div>
                        <p className="text-gray-300">{selectedFixtureType.details.duration}</p>
                      </div>
                      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                        <div className="flex items-center mb-2">
                          <Users2 className="w-5 h-5 text-green-400 mr-2" />
                          <span className="text-white font-semibold">Participants</span>
                        </div>
                        <p className="text-gray-300">{selectedFixtureType.details.participants}</p>
                      </div>
                      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                        <div className="flex items-center mb-2">
                          <Trophy className="w-5 h-5 text-yellow-400 mr-2" />
                          <span className="text-white font-semibold">Matches</span>
                        </div>
                        <p className="text-gray-300">{selectedFixtureType.details.matches}</p>
                      </div>
                    </div>

                    {/* Advantages and Disadvantages */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      <div>
                        <h4 className="text-xl font-bold text-white mb-4 flex items-center">
                          <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                          Advantages
                        </h4>
                        <ul className="space-y-2">
                          {selectedFixtureType.details.advantages.map((advantage, index) => (
                            <li key={index} className="flex items-start text-gray-300">
                              <div className="w-2 h-2 bg-green-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                              {advantage}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-white mb-4 flex items-center">
                          <X className="w-5 h-5 mr-2 text-red-400" />
                          Disadvantages
                        </h4>
                        <ul className="space-y-2">
                          {selectedFixtureType.details.disadvantages.map((disadvantage, index) => (
                            <li key={index} className="flex items-start text-gray-300">
                              <div className="w-2 h-2 bg-red-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                              {disadvantage}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Best For */}
                    <div className="mb-8">
                      <h4 className="text-xl font-bold text-white mb-4 flex items-center">
                        <Target className="w-5 h-5 mr-2 text-blue-400" />
                        Best For
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedFixtureType.details.bestFor.map((useCase, index) => (
                          <span
                            key={index}
                            className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm border border-blue-500/30"
                          >
                            {useCase}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="text-center">
                      <button
                        onClick={() => {
                          setSelectedFixtureType(null);
                          navigate('/create-tournament', { 
                            state: { 
                              selectedSport: 'Any Sport',
                              fixtureType: selectedFixtureType.name 
                            } 
                          });
                        }}
                        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl flex items-center mx-auto"
                      >
                        <span>Create {selectedFixtureType.name} Tournament</span>
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Call to Action */}
          <div className="w-full bg-gradient-to-r from-gray-900/50 to-black/50 backdrop-blur-sm py-12 mb-8">
            <div className="w-full px-4 lg:px-8 text-center">
              <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
                Ready to Start Your Tournament?
              </h2>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Choose your sport and create a professional tournament with our comprehensive management system.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate('/create-tournament')}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
                >
                  Create Tournament
                </button>
                <button
                  onClick={() => navigate('/existing-tournaments')}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
                >
                  View Existing Tournaments
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default OurSports; 