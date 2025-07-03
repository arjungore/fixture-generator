import React, { useState, useRef, useEffect } from 'react';
import { User, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// Sports data for dropdown grid
const sportsOptions = [
  {
    name: 'Cricket',
    img: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Football',
    img: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Basketball',
    img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Swimming',
    img: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Tennis',
    img: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Boxing',
    img: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Volleyball',
    img: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Others',
    img: 'https://cdn.pixabay.com/photo/2016/05/31/23/21/badminton-1428046_1280.jpg'
  }
];

const CreateTour = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedSports, setSelectedSports] = useState([]);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const toggleSport = (name) => {
    setSelectedSports((prev) =>
      prev.includes(name)
        ? prev.filter((s) => s !== name)
        : [...prev, name]
    );
  };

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
        <main className="w-full flex-1 flex flex-col items-center justify-center">
          <div className="w-full max-w-2xl mx-auto mt-10 mb-10 px-4">
            <div
              className={`bg-black/60 rounded-2xl shadow-2xl border border-gray-700/50 p-8 transition-all duration-300
                ${dropdownOpen ? 'min-h-[48rem] md:min-h-[38rem]' : 'min-h-[24rem]'}
              `}
              style={{ marginTop: dropdownOpen ? '2.5rem' : undefined }} // Add extra margin when dropdown is open
            >
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 tracking-wide">ENTER TOURNAMENT DETAILS</h2>
              <div className="mb-6">
                <label className="block text-lg font-semibold mb-2" htmlFor="tournamentName">TOURNAMENT NAME</label>
                <input
                  id="tournamentName"
                  type="text"
                  placeholder="Enter Name of Tournament"
                  className="w-full px-4 py-3 rounded-lg bg-gray-800/80 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-green-400 transition"
                />
              </div>
              <div className="mb-2">
                <label className="block text-sm text-gray-300 mb-2">
                  Select one or many sports from the below options and each will be displayed one by one
                </label>
                {/* Custom Dropdown */}
                <div className="relative z-30" ref={dropdownRef}>
                  <button
                    type="button"
                    className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-gray-800/80 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-green-400 transition"
                    onClick={() => setDropdownOpen((v) => !v)}
                  >
                    <span className="truncate">
                      {selectedSports.length === 0
                        ? 'Select Sports'
                        : selectedSports.join(', ')}
                    </span>
                    <ChevronDown size={20} />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute left-0 right-0 mt-2 bg-black/90 border border-green-500 rounded-xl shadow-2xl z-30 p-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {sportsOptions.map((sport) => (
                          <div
                            key={sport.name}
                            className={`relative rounded-lg overflow-hidden border-2 transition-all duration-200 cursor-pointer
                              ${selectedSports.includes(sport.name)
                                ? 'border-green-500 bg-green-900/30'
                                : 'border-gray-700 bg-gray-800/60 hover:border-green-400'}
                            `}
                            onClick={() => toggleSport(sport.name)}
                          >
                            <img
                              src={sport.img}
                              alt={sport.name}
                              className="w-full h-20 object-cover"
                            />
                            <div className="absolute top-2 right-2">
                              <input
                                type="checkbox"
                                checked={selectedSports.includes(sport.name)}
                                readOnly
                                className="form-checkbox h-5 w-5 text-green-500 bg-black border-gray-400 rounded focus:ring-0"
                              />
                            </div>
                            <div className="p-2 text-center font-semibold text-white text-base">
                              {sport.name}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-center mt-8">
                <button className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-16 rounded-xl shadow-xl transition-all duration-300">
                  NEXT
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

export default CreateTour;