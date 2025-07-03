import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CreateTour from './pages/CreateTour';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import { ProfileProvider } from './context/ProfileContext';
// import Navbar from './components/Navbar';


function App() {
  return (
    <ProfileProvider>
      <Router>
        <Navbar />
        {/* <Header /> */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create-tournament" element={<CreateTour />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Router>
    </ProfileProvider>
  );
}

export default App;