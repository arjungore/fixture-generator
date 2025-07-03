import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CreateTour from './pages/CreateTour';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create-tournament" element={<CreateTour />} />
      </Routes>
    </Router>
  );
}

export default App;