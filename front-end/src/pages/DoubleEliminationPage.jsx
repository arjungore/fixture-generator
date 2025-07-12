import React from 'react'
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BackArrow from '../components/BackArrow';


function DoubleEliminationPage() {
  return (
    <div className="w-full min-h-screen relative text-black flex flex-col">
      <Navbar />
      <div className="absolute top-20 left-4 z-20">
        <BackArrow onClick={() => window.history.back()} />
      </div>
      <div className="flex flex-col items-center justify-center flex-1 pt-32 pb-20">
        <h1 className="text-3xl font-bold mb-8">Double Elimination Page</h1>
      </div>
      <div className="w-full mt-auto">
        <Footer />
      </div>
    </div>
  );
}

export default DoubleEliminationPage
