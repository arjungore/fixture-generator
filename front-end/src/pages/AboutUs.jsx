import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import reactLogo from '../assets/react.svg';

const AboutUs = () => {
  return (
    <div className="w-full min-h-screen relative text-white">
      <Navbar />
      {/* Hero Section with Large Image */}
      <div className="relative h-[70vh] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.7)), url('https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&h=1080&fit=crop')`
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center max-w-4xl mx-auto px-4">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-green-400 to-lime-500 text-transparent bg-clip-text">
              Our Mission
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
              Revolutionizing sports tournament management through innovation and accessibility
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative bg-black/95">
        {/* Mission Statement Section */}
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-4xl font-bold text-lime-400">Creating Impact Through Sports</h2>
              <p className="text-lg text-gray-300 leading-relaxed">
                ZEMO Sports Live has evolved from a simple tournament management tool to a comprehensive platform 
                that brings together athletes, organizers, and fans. With thousands of successful tournaments 
                powered by our platform, we're redefining how sports events are organized and experienced.
              </p>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-lime-500 rounded-full flex items-center justify-center">
                  <img src={reactLogo} alt="ZEMO Logo" className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">ZEMO Sports Live</h3>
                  <p className="text-gray-400">Empowering sports communities</p>
                </div>
              </div>
            </div>
            <div className="relative h-[400px] rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=600&fit=crop" 
                alt="Sports"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="max-w-7xl mx-auto px-4 py-20 border-t border-gray-800">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-lime-400 mb-4">Why Choose ZEMO</h2>
            <p className="text-lg text-gray-300">Experience the future of tournament management</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Automated Fixtures",
                description: "Lightning-fast tournament bracket generation with advanced algorithms",
                icon: (
                  <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                )
              },
              {
                title: "Multi-Sport Support",
                description: "Comprehensive support for various sports and tournament formats",
                icon: (
                  <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )
              },
              {
                title: "Real-time Updates",
                description: "Live scoring and instant notifications for all participants",
                icon: (
                  <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )
              }
            ].map((feature, index) => (
              <div key={index} className="bg-gray-900/50 rounded-xl p-8 border border-gray-800 hover:border-green-500/50 transition-all duration-300">
                <div className="bg-green-500/10 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Section with Image */}
        <div className="relative py-20">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl order-2 md:order-1">
                <img 
                  src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=1000&fit=crop" 
                  alt="Team"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
              <div className="space-y-12 order-1 md:order-2">
                <div className="space-y-6">
                  <h2 className="text-4xl font-bold text-lime-400">Our Impact</h2>
                  <p className="text-lg text-gray-300">
                    We're proud of the impact we've made in the sports community. Our platform has helped 
                    organize thousands of successful tournaments across multiple sports disciplines.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-8">
                  {[
                    { number: "500+", label: "Active Tournaments" },
                    { number: "10K+", label: "Registered Players" },
                    { number: "50+", label: "Sports Categories" },
                    { number: "100%", label: "Success Rate" }
                  ].map((stat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-3xl font-bold text-green-400 mb-2">{stat.number}</div>
                      <div className="text-sm text-gray-400">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-7xl mx-auto px-4 py-20 border-t border-gray-800">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-lime-400 mb-6">Ready to Get Started?</h2>
            <p className="text-lg text-gray-300 mb-8">
              Join thousands of successful tournament organizers using ZEMO Sports Live
            </p>
            <button className="bg-gradient-to-r from-green-500 to-lime-500 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-lime-600 transition-all duration-300 transform hover:scale-105 shadow-xl">
              Create Your Tournament
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AboutUs;