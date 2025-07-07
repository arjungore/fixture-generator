import React, { useRef, useState } from 'react';
import Footer from '../components/Footer';
import { useProfile } from '../context/ProfileContext';
import ImageCropModal from '../components/ImageCropModal';
import Navbar from '../components/Navbar';

const Profile = () => {
  const fileInputRef = useRef(null);
  const { profileImage, setProfileImage } = useProfile();
  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [formData, setFormData] = React.useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    contactNumber: '',
    password: '',
    state: '',
    city: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageClick = () => {
    fileInputRef.current.click();
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target.result);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (croppedImage) => {
    setProfileImage(croppedImage);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the data to your backend
    console.log('Form submitted:', { ...formData, profileImage });
  };

  return (
    <div className="w-full min-h-screen relative text-white">
      <Navbar />
      {/* Stadium Background */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
        }}
      />
      <div className="relative z-10 w-full min-h-screen flex flex-col pt-24 pb-16">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="bg-black/70 rounded-xl shadow-lg p-8 md:p-12 w-full max-w-3xl border border-gray-400/40">
            <h2 className="text-3xl font-bold text-white mb-6 text-center">Edit profile</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              <div className="flex flex-col space-y-4">
                <div>
                  <label className="text-white font-semibold">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    placeholder="Enter your first name"
                    className="w-full mt-1 px-3 py-2 rounded bg-gray-900/80 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-500"
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="text-white font-semibold">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    className="w-full mt-1 px-3 py-2 rounded bg-gray-900/80 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-500"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="text-white font-semibold">Address</label>
                  <input
                    type="text"
                    name="address"
                    placeholder="Enter your address"
                    className="w-full mt-1 px-3 py-2 rounded bg-gray-900/80 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-500"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="text-white font-semibold">Contact Number</label>
                  <input
                    type="tel"
                    name="contactNumber"
                    placeholder="Enter your contact number"
                    className="w-full mt-1 px-3 py-2 rounded bg-gray-900/80 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-500"
                    value={formData.contactNumber}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="text-white font-semibold">Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    className="w-full mt-1 px-3 py-2 rounded bg-gray-900/80 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-500"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="flex flex-col items-center space-y-4">
                <div className="relative group">
                  <div 
                    className="w-32 h-32 rounded-full bg-gray-700 overflow-hidden mb-4 cursor-pointer relative"
                    onClick={handleImageClick}
                  >
                    <div className="absolute inset-0 bg-gray-800 blur-sm"></div>
                    <img
                      src={profileImage || "/profile-placeholder.jpg"}
                      alt="Profile"
                      className="absolute inset-0 w-full h-full object-cover z-10"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </div>
                <div>
                  <label className="text-white font-semibold">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Enter your last name"
                    className="w-full mt-1 px-3 py-2 rounded bg-gray-900/80 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-500"
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="text-white font-semibold">State</label>
                  <input
                    type="text"
                    name="state"
                    placeholder="Enter your state"
                    className="w-full mt-1 px-3 py-2 rounded bg-gray-900/80 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-500"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="text-white font-semibold">City</label>
                  <input
                    type="text"
                    name="city"
                    placeholder="Enter your city"
                    className="w-full mt-1 px-3 py-2 rounded bg-gray-900/80 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-500"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="md:col-span-2 flex justify-center mt-4">
                <button
                  type="submit"
                  className="bg-lime-400 hover:bg-lime-500 text-black font-semibold px-8 py-3 rounded transition-colors duration-200"
                >
                  SAVE DETAILS
                </button>
              </div>
            </form>
          </div>
        </main>
        <Footer />
      </div>

      {showCropModal && selectedImage && (
        <ImageCropModal
          image={selectedImage}
          onCropComplete={handleCropComplete}
          onClose={() => setShowCropModal(false)}
        />
      )}
    </div>
  );
};

export default Profile;