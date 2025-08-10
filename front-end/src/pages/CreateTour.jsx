import React, { useState, useRef, useEffect } from 'react';
import { User, ChevronDown } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';
import { tournamentAPI } from '../utils/api';

// AnimatedButton component
function AnimatedButton({ color, children, onClick, disabled }) {
  const [active, setActive] = React.useState(false);

  let activeClass = '';
  let normalClass = '';
  if (color === 'green') {
    activeClass = 'border-2 border-[#7ED321] bg-[#7ED321]/20 text-[#7ED321]';
    normalClass =
      'bg-[#7ED321] hover:bg-[#6bc11c] text-black shadow-2xl hover:shadow-[#7ED321]/30';
  } else if (color === 'blue') {
    activeClass = 'border-2 border-blue-400 bg-blue-600/20 text-blue-400';
    normalClass =
      'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-2xl hover:shadow-blue-500/30';
  } else {
    activeClass = 'border-2 border-gray-400 bg-gray-600/20 text-gray-400';
    normalClass = 'bg-gray-400 text-white';
  }

  return (
    <button
      className={
        (active ? activeClass : normalClass) +
        ' font-bold py-3 px-8 rounded-xl min-w-48 text-base transition-all duration-150' +
        (disabled ? ' opacity-50 cursor-not-allowed' : '')
      }
      style={{ outline: active ? 'none' : undefined }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      onMouseLeave={() => setActive(false)}
      onMouseEnter={() => setActive(true)}
      onTouchStart={() => setActive(true)}
      onTouchEnd={() => setActive(false)}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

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
    name: '8 Ball Pool',
    img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80'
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
  const [tournamentName, setTournamentName] = useState(""); // add state for tournament name
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null); // Store the uploaded image URL
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if sport was pre-selected from Our Sports page
  useEffect(() => {
    if (location.state?.selectedSport) {
      setSelectedSports([location.state.selectedSport]);
    }
    // If fixture type was also passed, we could store it for later use
    if (location.state?.fixtureType) {
      // Store fixture type preference (could be used in fixture type selection later)
      localStorage.setItem('preferredFixtureType', location.state.fixtureType);
    }
  }, [location.state]);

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

  const handleImageUpload = async (file) => {
    if (!file) return;
    
    setUploading(true);
    try {
      const response = await tournamentAPI.uploadImage(file);
      setImageUrl(response.imageData); // Store the base64 data URL directly
    } catch (error) {
      console.error('Failed to upload image:', error);
      alert('Failed to upload image. Please try again.');
      // Reset image state on error
      setImageFile(null);
      setImagePreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleCreateTournament = () => {
    if (!tournamentName.trim()) {
      alert('Please enter a tournament name');
      return;
    }
    if (selectedSports.length === 0) {
      alert('Please select at least one sport');
      return;
    }
    // Navigate to fixture type page with selected sports and image URL
    navigate('/fixture-type', { 
      state: { 
        selectedSports, 
        tournamentName,
        image: imageUrl 
      } 
    });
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
        {/* Back Arrow */}
        <div className="absolute top-20 left-4 z-20">
          <BackArrow onClick={() => navigate('/')} />
        </div>
        {/* Main Content */}
        <main className="w-full flex-1 flex flex-col items-center justify-center">
          <div className="w-full max-w-2xl mx-auto mt-10 mb-10 px-4">
            <div
              className={`bg-black/60 rounded-2xl shadow-2xl border border-gray-700/50 p-8 transition-all duration-300
                ${dropdownOpen ? 'min-h-[38rem] md:min-h-[50rem]' : 'min-h-[24rem]'}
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
                  value={tournamentName}
                  onChange={e => setTournamentName(e.target.value)}
                />
              </div>
              {/* Tournament Image Upload */}
              <div className="mb-6">
                <label className="block text-lg font-semibold mb-2">Add Tournament Image <span className="text-gray-400 text-sm">(optional, JPG/PNG)</span></label>
                <div
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl transition-colors duration-200 ${imagePreview ? 'border-green-400 bg-green-900/10' : 'border-gray-500 bg-gray-800/40'} ${uploading ? 'cursor-wait opacity-75' : 'hover:border-green-400 cursor-pointer'} py-8 px-4 relative`}
                  onClick={uploading ? undefined : () => fileInputRef.current && fileInputRef.current.click()}
                  onKeyDown={uploading ? undefined : e => { if (e.key === 'Enter') fileInputRef.current && fileInputRef.current.click(); }}
                  tabIndex={uploading ? -1 : 0}
                  role="button"
                  style={{ outline: 'none' }}
                >
                  {!imagePreview ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4a1 1 0 011-1h8a1 1 0 011 1v12m-4 4h-4a1 1 0 01-1-1v-4h6v4a1 1 0 01-1 1z" /></svg>
                      <span className="text-gray-300">{uploading ? 'Uploading...' : 'Click to upload image'}</span>
                      <input
                        ref={fileInputRef}
                        id="tournamentImage"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setImageFile(file);
                            const reader = new FileReader();
                            reader.onloadend = () => setImagePreview(reader.result);
                            reader.readAsDataURL(file);
                            // Upload image to backend
                            await handleImageUpload(file);
                          } else {
                            setImageFile(null);
                            setImagePreview(null);
                            setImageUrl(null);
                          }
                        }}
                      />
                    </>
                  ) : (
                    <div className="flex flex-col items-center w-full">
                      <img src={imagePreview} alt="Tournament Preview" className="max-h-48 rounded-lg border border-green-400 shadow mb-2" />
                      <button
                        type="button"
                        className="mt-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-semibold shadow"
                        onClick={e => { 
                          e.stopPropagation(); 
                          setImageFile(null); 
                          setImagePreview(null); 
                          setImageUrl(null);
                        }}
                      >Remove Image</button>
                    </div>
                  )}
                </div>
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
                    <ChevronDown className="w-5 h-5 ml-2" />
                  </button>
                  {dropdownOpen && (
                    <div className="w-full mt-2 rounded-lg bg-gray-800/90 border border-gray-700 shadow-lg overflow-hidden custom-scrollbar"
                      style={{ maxHeight: '20rem', overflowY: 'auto' }}>
                      <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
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
                                className="form-checkbox h-5 w-5 text-green-500 bg-black border-gray-400 rounded focus:ring-0"
                                type="checkbox"
                                checked={selectedSports.includes(sport.name)}
                                readOnly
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
              <div className="flex justify-center mt-6">
                <AnimatedButton color="green" onClick={handleCreateTournament} disabled={!tournamentName.trim()}>
                  NEXT
                </AnimatedButton>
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

/* Add this style at the end of the file or in your global CSS */
<style jsx>{`
  .custom-scrollbar::-webkit-scrollbar {
    width: 0;
  }
  .custom-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
`}</style>