// API base URL - adjust this to match your backend server
const API_BASE_URL = 'http://localhost:5000/api';

// Tournament API functions
export const tournamentAPI = {
  // Create a new tournament
  create: async (tournamentData) => {
    const response = await fetch(`${API_BASE_URL}/tournaments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tournamentData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create tournament');
    }
    
    return response.json();
  },

  // Get all tournaments
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/tournaments`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch tournaments');
    }
    
    return response.json();
  },

  // Get tournament by ID
  getById: async (tournamentId) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch tournament');
    }
    
    return response.json();
  },

  // Update tournament
  update: async (tournamentId, updateData) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update tournament');
    }
    
    return response.json();
  },

  // Delete tournament
  delete: async (tournamentId) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete tournament');
    }
    
    return response.json();
  },

  // Upload players to tournament
  uploadPlayers: async (tournamentId, players) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/players`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ players }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to upload players');
    }
    
    return response.json();
  },

  // Get tournament players
  getPlayers: async (tournamentId) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/players`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch players');
    }
    
    return response.json();
  },

  // Update seeding configuration
  updateSeeding: async (tournamentId, players, seedingConfiguration) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/seeding`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ players, seedingConfiguration }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update seeding');
    }
    
    return response.json();
  },

  // Save single elimination results
  saveSingleEliminationResults: async (tournamentId, results) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/single-elimination/results`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tournamentId, results }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to save single elimination results');
    }
    return response.json();
  }
};

// Tournament Draft LocalStorage Utilities
export const getTournamentDraft = () => {
  const draft = localStorage.getItem('tournamentDraft');
  return draft ? JSON.parse(draft) : {};
};

export const setTournamentDraft = (updates) => {
  const current = getTournamentDraft();
  const updated = { ...current, ...updates };
  localStorage.setItem('tournamentDraft', JSON.stringify(updated));
};

export const clearTournamentDraft = () => {
  localStorage.removeItem('tournamentDraft');
};

export default tournamentAPI;
