import React from 'react';

const ProfilePage = () => {
  return (
    <div className="min-h-screen bg-[#0f1623] text-white p-8">
      {/* Navigation Bar */}
      <nav className="flex justify-between items-center mb-12 px-4">
        <div className="flex items-center">
          <img src="/logo.png" alt="ZEMO" className="h-8" />
          <span className="ml-2 text-[#a4d058]">SPORTIFY LIFE!</span>
        </div>
        <div className="flex gap-8">
          <a href="#" className="text-white hover:text-[#a4d058]">HOME</a>
          <a href="#" className="text-white hover:text-[#a4d058]">ABOUT US</a>
          <a href="#" className="text-white hover:text-[#a4d058]">CONTACT US</a>
          <a href="#" className="text-white hover:text-[#a4d058]">OUR SPORTS</a>
        </div>
        <div className="w-10 h-10 rounded-full bg-white"></div>
      </nav>

      {/* Profile Edit Form */}
      <div className="max-w-4xl mx-auto bg-[#1a2332] rounded-xl p-8">
        <h1 className="text-3xl mb-8">Edit profile</h1>
        
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-6">
            {/* Left Column */}
            <div>
              <label className="block mb-2">First</label>
              <input
                type="text"
                className="w-full p-3 rounded bg-white text-black"
                placeholder="Mehrab"
              />
            </div>

            <div>
              <label className="block mb-2">Email</label>
              <div className="relative">
                <input
                  type="email"
                  className="w-full p-3 rounded bg-white text-black"
                  placeholder="Mehrabbozorgi.business@gmail.com"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-5 h-5 bg-[#a4d058] rounded-full flex items-center justify-center">
                    ✓
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block mb-2">Address</label>
              <input
                type="text"
                className="w-full p-3 rounded bg-white text-black"
                placeholder="33062 Zboncak isle"
              />
            </div>

            <div>
              <label className="block mb-2">Contact Number</label>
              <input
                type="text"
                className="w-full p-3 rounded bg-white text-black"
                placeholder="58077.79"
              />
            </div>

            <div>
              <label className="block mb-2">Password</label>
              <div className="relative">
                <input
                  type="password"
                  className="w-full p-3 rounded bg-white text-black"
                  placeholder="sbdfbnd65sfdvb s"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-5 h-5 bg-[#a4d058] rounded-full flex items-center justify-center">
                    ✓
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Right Column */}
            <div>
              <label className="block mb-2">Last</label>
              <input
                type="text"
                className="w-full p-3 rounded bg-white text-black"
                placeholder="Bozorgi"
              />
            </div>

            <div className="mt-auto pt-8">
              <div className="flex justify-center mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden">
                  <img
                    src="https://via.placeholder.com/128"
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2">Stat</label>
                <input
                  type="text"
                  className="w-full p-3 rounded bg-white text-black"
                  placeholder="Bozorgi"
                />
              </div>

              <div className="mt-4">
                <label className="block mb-2">Cit</label>
                <input
                  type="text"
                  className="w-full p-3 rounded bg-white text-black"
                  placeholder="Mehrab"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <button className="bg-[#a4d058] text-black px-8 py-3 rounded-md font-semibold hover:bg-[#93bc4f] transition-colors">
            SAVE DETAILS
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center mt-12 text-sm text-gray-400">
        <div className="flex justify-center gap-4">
          <a href="#" className="hover:text-[#a4d058]">Terms & Conditions</a>
          <span>|</span>
          <a href="#" className="hover:text-[#a4d058]">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
};

export default ProfilePage; 