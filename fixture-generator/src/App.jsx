import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CreateTour from './pages/CreateTour';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import { ProfileProvider } from './context/ProfileContext';
import ExistingTournaments from './pages/ExistingTournaments';
import MultiSportsPage from './pages/MultiSportsPage';
import FixtureType from './pages/FixtureType';
import UploadPlayers from './pages/UploadPlayers';
import SeedingPage from './pages/SeedingPage';

function App() {
  return (
    <ProfileProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create-tournament" element={<CreateTour />} />
          <Route path="/fixture-type" element={<FixtureType />} />
          <Route path="/upload-players" element={<UploadPlayers />} />
          <Route path="/seeding" element={<SeedingPage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/existing-tournaments" element={<ExistingTournaments />} />
          <Route path="/tournaments/:tournamentId" element={<MultiSportsPage />} />
        </Routes>
      </Router>
    </ProfileProvider>
  );
}

export default App;