import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';

const HomePage = () => {
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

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
    }
  ];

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

  return (
    <div className="w-full min-h-screen relative text-white">
      {/* Stadium Background */}
      <div 
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      
      {/* Main content with proper z-index */}
      <div className="relative z-10 w-full min-h-screen flex flex-col">

        {/* Header */}
        <header className="w-full bg-black/40 backdrop-blur-md border-b border-gray-700/50">
          <div className="w-full px-6 lg:px-12 py-5">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-green-400 to-green-600 p-3 rounded-xl shadow-2xl">
                  <span className="text-black font-bold text-2xl">Z</span>
                </div>
                <div>
                  <div className="font-bold text-2xl text-white drop-shadow-lg">ZEMO</div>
                  <div className="text-sm text-gray-300">SPORTS LIVE</div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="hidden lg:flex items-center space-x-10">
                <a href="#" className="text-green-400 font-semibold text-lg hover:text-green-300 transition-colors duration-300 drop-shadow-md">HOME</a>
                <a href="#" className="text-white font-medium text-lg hover:text-green-300 transition-colors duration-300 drop-shadow-md">ABOUT US</a>
                <a href="#" className="text-white font-medium text-lg hover:text-green-300 transition-colors duration-300 drop-shadow-md">CONTACT US</a>
                <a href="#" className="text-white font-medium text-lg hover:text-green-300 transition-colors duration-300 drop-shadow-md">OUR SPORTS</a>
              </nav>

              {/* Profile Icon */}
              <div className="bg-black/60 backdrop-blur-sm p-3 rounded-full hover:bg-black/80 transition-colors cursor-pointer shadow-2xl border border-gray-600/50">
                <User size={24} className="text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="w-full flex-1">
          {/* Hero Section */}
          <div className="w-full text-center py-12 px-6">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-green-500 to-emerald-600 mb-4 drop-shadow-lg">
              HOME PAGE !
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Welcome to ZEMO Sports Live - Your ultimate destination for sports tournaments and live action
            </p>
          </div>

          {/* Sports Images Carousel */}
          <div className="relative w-full px-6 lg:px-12 mb-16">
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
              className="flex gap-6 overflow-x-auto pb-6 px-4"
              style={{ 
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              {sportsImages.map((item) => (
                <div
                  key={item.id}
                  className="flex-shrink-0 w-80 h-96 lg:w-96 lg:h-[28rem] rounded-3xl overflow-hidden relative group cursor-pointer transform hover:scale-105 transition-all duration-500 shadow-2xl hover:shadow-3xl"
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
          <div className="w-full flex flex-col sm:flex-row gap-6 justify-center items-center px-6 mb-16">
            <button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 px-12 rounded-2xl transform hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-green-500/30 min-w-64 text-lg">
              CREATE TOURNAMENT
            </button>
            <button className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-4 px-12 rounded-2xl transform hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-blue-500/30 min-w-64 text-lg">
              EXISTING TOURNAMENT
            </button>
          </div>

          {/* Stats Section */}
          <div className="w-full bg-gradient-to-r from-gray-900/50 to-black/50 backdrop-blur-sm py-16 mb-16">
            <div className="w-full px-6 lg:px-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
        </main>

        {/* Footer */}
        <footer className="w-full bg-black/60 backdrop-blur-sm border-t border-gray-800 py-8">
          <div className="w-full px-6 lg:px-12">
            <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-green-400 to-green-600 p-2 rounded-lg">
                  <span className="text-black font-bold text-lg">Z</span>
                </div>
                <div className="text-xl font-bold">ZEMO SPORTS LIVE</div>
              </div>
              <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-8 text-gray-400">
                <a href="#" className="hover:text-white transition-colors duration-300">Terms & Conditions</a>
                <span className="hidden sm:inline">|</span>
                <a href="#" className="hover:text-white transition-colors duration-300">Privacy Policy</a>
                <span className="hidden sm:inline">|</span>
                <a href="#" className="hover:text-white transition-colors duration-300">Support</a>
              </div>
            </div>
            <div className="text-center text-gray-500 text-sm mt-6 pt-6 border-t border-gray-800">
              © 2025 ZEMO Sports Live. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default HomePage;