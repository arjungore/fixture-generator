import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const sportsImages = [
  {
    id: 1,
    sport: 'Cricket',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=400&h=500&fit=crop',
    gradient: 'from-orange-400 via-red-500 to-pink-500'
  },
  {
    id: 2,
    sport: 'Football',
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=500&fit=crop',
    gradient: 'from-blue-500 via-purple-500 to-red-500'
  },
  {
    id: 3,
    sport: 'Basketball',
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=500&fit=crop',
    gradient: 'from-blue-400 via-indigo-500 to-purple-600'
  },
  {
    id: 4,
    sport: 'Tennis',
    image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=400&h=500&fit=crop',
    gradient: 'from-green-400 via-blue-500 to-purple-600'
  },
  {
    id: 5,
    sport: 'Volleyball',
    image: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=400&h=500&fit=crop',
    gradient: 'from-yellow-400 via-orange-500 to-red-500'
  },
  {
    id: 6,
    sport: 'Swimming',
    image: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=400&h=500&fit=crop',
    gradient: 'from-cyan-400 via-blue-500 to-indigo-600'
  },
  {
    id: 7,
    sport: 'Boxing',
    image: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=400&h=500&fit=crop',
    gradient: 'from-red-500 via-pink-500 to-purple-600'
  },
  {
    id: 8,
    sport: 'Badminton',
    image: 'https://cdn.pixabay.com/photo/2016/05/31/23/21/badminton-1428046_1280.jpg',
    gradient: 'from-green-300 via-yellow-300 to-green-500'
  },
  {
    id: 9,
    sport: 'Athletics',
    image: 'https://media.assettype.com/freepressjournal/2025-05-07/t41picir/Aanchal-13.png',
    gradient: 'from-pink-400 via-yellow-400 to-orange-500'
  },
  {
    id: 10,
    sport: 'Chess',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Chess_pieces_close_up.jpg/1200px-Chess_pieces_close_up.jpg',
    gradient: 'from-gray-700 via-gray-900 to-black'
  },
  {
    id: 11,
    sport: 'Table Tennis',
    image: 'https://media.istockphoto.com/id/1425158165/photo/table-tennis-ping-pong-paddles-and-white-ball-on-blue-board.jpg?s=612x612&w=0&k=20&c=KSdi4bEGoxdhaGMnl6CZaqTLbKbobArgrrpLem3oN98=',
    gradient: 'from-blue-300 via-pink-300 to-red-400'
  },
  {
    id: 12,
    sport: 'Karate',
    image: 'https://media.istockphoto.com/id/171572016/photo/woman-in-silhouette-practicing-martial-arts-karate-sunset-outdoors-sky.jpg?s=612x612&w=0&k=20&c=T8FmKIdB2jcV7MF6MpnehoKCZFM5jqRyqGqUe8DfQe4=',
    gradient: 'from-yellow-400 via-red-400 to-pink-500'
  }
];

const HomePage = () => {
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const navigate = useNavigate();

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const scrollAmount = 320;
    if (direction === 'left') {
      container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    setCanScrollLeft(container.scrollLeft > 0);
    setCanScrollRight(container.scrollLeft < container.scrollWidth - container.clientWidth - 10);
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      handleScroll(); // Initial check
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  // AnimatedButton component
  function AnimatedButton({ color, children, onClick }) {
    const [active, setActive] = React.useState(false);

    let activeClass = "";
    let normalClass = "";
    if (color === "green") {
      // Use #7ED321 for all green button states, with white text and no transparency
      activeClass = "border-2 border-[#7ED321] bg-[#7ED321] text-white shadow-green-300/40";
      normalClass = "border-2 border-transparent bg-[#7ED321] text-white shadow-2xl hover:scale-105 hover:shadow-green-300/20";
    } else if (color === "blue") {
      // Make blue button solid and always white text, like green button
      activeClass = "border-2 border-blue-500 bg-blue-600 text-white shadow-blue-300/40";
      normalClass = "border-2 border-transparent bg-blue-600 text-white shadow-2xl hover:scale-105 hover:shadow-blue-300/20";
    } else {
      // fallback
      activeClass = "border-2 border-gray-400 bg-gray-600/20 text-gray-400";
      normalClass = "border-2 border-transparent bg-gray-400 text-white";
    }

    return (
      <button
        className={
          (active ? activeClass : normalClass) +
          " font-bold py-3 px-8 rounded-xl min-w-64 text-base transition-all duration-150 whitespace-nowrap"
        }
        style={{ outline: active ? "none" : undefined }}
        onMouseDown={() => setActive(true)}
        onMouseUp={() => setActive(false)}
        onMouseLeave={() => setActive(false)}
        onTouchStart={() => setActive(true)}
        onTouchEnd={() => setActive(false)}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }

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
          <div className="w-full text-center py-6 px-6">
            {/* Removed "HOME PAGE !" heading */}
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Welcome to ZEMO Sports Live - Your ultimate destination for sports tournaments and live action
            </p>
          </div>
          {/* Sports Images Carousel */}
          <div className="relative w-full px-4 lg:px-8 mb-8">
            {/* Scroll Buttons */}
            {canScrollLeft && (
              <button
                onClick={() => scroll('left')}
                className="absolute left-8 lg:left-16 top-1/2 -translate-y-1/2 z-20 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full backdrop-blur-sm transition-all duration-300 shadow-xl hover:scale-110"
              >
                <ChevronLeft size={24} />
              </button>
            )}
            {canScrollRight && (
              <button
                onClick={() => scroll('right')}
                className="absolute right-8 lg:right-16 top-1/2 -translate-y-1/2 z-20 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full backdrop-blur-sm transition-all duration-300 shadow-xl hover:scale-110"
              >
                <ChevronRight size={24} />
              </button>
            )}
            {/* Scrollable Container */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex gap-4 overflow-x-auto pb-4 px-2"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              {sportsImages.map((item) => (
                <div
                  key={item.id}
                  className="flex-shrink-0 w-64 h-[20rem] lg:w-64 lg:h-[28rem] rounded-2xl overflow-hidden relative group cursor-pointer transform hover:scale-105 transition-all duration-500 shadow-2xl hover:shadow-3xl"
                >
                  {/* Background Image */}
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                    style={{ backgroundImage: `url(${item.image})` }}
                  />
                  {/* Gradient Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-70 group-hover:opacity-80 transition-opacity duration-300`} />
                  {/* Sport Silhouette Effect */}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300" />
                  {/* Content */}
                  <div className="absolute bottom-8 left-8 right-8">
                    <h3 className="text-2xl lg:text-3xl font-bold text-white drop-shadow-lg mb-3 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                      {item.sport}
                    </h3>
                    <div className="w-16 h-1 bg-white rounded-full opacity-80 group-hover:opacity-100 group-hover:w-20 transition-all duration-300" />
                    <p className="text-white/80 text-sm mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                      Experience the thrill of {item.sport.toLowerCase()}
                    </p>
                  </div>
                  {/* Hover Effect */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {/* Shine Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out" />
                </div>
              ))}
            </div>
          </div>
          {/* Tournament Buttons */}
          <div className="w-full flex flex-col sm:flex-row gap-16 justify-center items-center px-4 mb-8">
            <AnimatedButton color="green" onClick={() => navigate('/create-tournament')}>
              CREATE TOURNAMENT
            </AnimatedButton>
            <AnimatedButton color="blue" onClick={() => navigate('/existing-tournaments')}>
              MY TOURNAMENTS
            </AnimatedButton>
          </div>
          {/* Spacer to push stats section just a little below the fold */}
          <div className="h-[32px] md:h-[48px] lg:h-[64px]" />
          {/* Stats Section */}
          <div className="w-full bg-gradient-to-r from-gray-900/50 to-black/50 backdrop-blur-sm py-8 mb-8">
            <div className="w-full px-4 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold text-green-400 mb-2">500+</div>
                  <div className="text-gray-300 text-lg">Active Tournaments</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold text-blue-400 mb-2">10K+</div>
                  <div className="text-gray-300 text-lg">Registered Players</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl lg:text-5xl font-bold text-purple-400 mb-2">50+</div>
                  <div className="text-gray-300 text-lg">Sports Categories</div>
                </div>
              </div>
            </div>
          </div>
          {/* Bottom spacing to ensure footer doesn't overlap */}
          <div className="h-8"></div>
        </main>
        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default HomePage;