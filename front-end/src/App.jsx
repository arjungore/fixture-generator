import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CreateTour from './pages/CreateTour';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import { ProfileProvider } from './context/ProfileContext';
import { AuthProvider } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import MyTournaments from './pages/MyTournaments';
import MultiSportsPage from './pages/MultiSportsPage';
import FixtureType from './pages/FixtureType';
import UploadPlayers from './pages/UploadPlayers';
import SeedingPage from './pages/SeedingPage';
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';
import OurSports from './pages/OurSports';
import SingleEliminationPage from './pages/SingleEliminationPage';
import GroupResults from './pages/GroupResults';
import GroupStageConfig from './pages/GroupStageConfig';
import GroupStageMatches from './pages/GroupStageMatches';
import FinalFixtures from './pages/FinalFixtures';
import SingleEliminationFinalFixtures from './pages/SingleEliminationFinalFixtures';
import DoubleEliminationPage from './pages/DoubleEliminationPage';
import RoundRobinPage from './pages/RoundRobinPage';
import PointsTablePage from './pages/PointsTablePage';
import DoubleEliminationFinalFixtures from './pages/DoubleEliminationFinalFixtures';

function App() {
  return (
    <AuthProvider>
      <ProfileProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/create-tournament" element={<CreateTour />} />
          <Route path="/fixture-type" element={<FixtureType />} />
          <Route path="/upload-players" element={<UploadPlayers />} />
          <Route path="/seeding" element={<SeedingPage />} />
          <Route path="/single-elimination" element={<SingleEliminationPage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-tournaments" element={<MyTournaments />} />
          <Route path="/multi-sports/:tournamentId" element={<MultiSportsPage />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/sports" element={<OurSports />} />
          <Route path="/group-stage-config" element={<GroupStageConfig />} />
          <Route path="/group-results" element={<GroupResults />} />
          <Route path="/group-stage-matches" element={<GroupStageMatches />} />
          <Route path="/final-fixtures" element={<FinalFixtures />} />
          <Route path="/single-elimination-finals" element={<SingleEliminationFinalFixtures />} />
          <Route path="/double-elimination" element={<DoubleEliminationPage />} />
          <Route path="/round-robin" element={<RoundRobinPage />} />
          <Route path="/points-table" element={<PointsTablePage />} />
          <Route path="/double-elimination-final-fixtures" element={<DoubleEliminationFinalFixtures />} />
        </Routes>
      </Router>
    </ProfileProvider>
    </AuthProvider>
  );
}

export default App;