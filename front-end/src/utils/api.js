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

  // Group stage functions
  saveGroupsOnly: async (tournamentId, groupsData) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/groups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(groupsData),
    });
    
    if (!response.ok) {
      let errorMessage = 'Failed to save groups';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        // If response is not JSON (e.g., HTML error page), use status text
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  createGroupStage: async (tournamentId, groupStageData) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/group-stage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(groupStageData),
    });
    
    if (!response.ok) {
      let errorMessage = 'Failed to create group stage';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  getGroupStageData: async (tournamentId) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/group-stage`);
    
    if (!response.ok) {
      let errorMessage = 'Failed to fetch group stage data';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  updateMatchResult: async (tournamentId, matchId, result) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/group-stage/matches/${matchId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ result }),
    });
    
    if (!response.ok) {
      let errorMessage = 'Failed to update match result';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  // Knockout qualifiers functions
  saveKnockoutQualifiers: async (tournamentId, qualifiers) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/knockout-qualifiers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ qualifiers }),
    });
    
    if (!response.ok) {
      let errorMessage = 'Failed to save knockout qualifiers';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  getKnockoutQualifiers: async (tournamentId) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/knockout-qualifiers`);
    
    if (!response.ok) {
      let errorMessage = 'Failed to get knockout qualifiers';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  // Round Robin functions
  createRoundRobin: async (tournamentId, roundRobinData) => {
    const url = `${API_BASE_URL}/tournaments/${tournamentId}/round-robin`;
    console.log('Making POST request to:', url);
    console.log('Request data:', roundRobinData);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(roundRobinData),
    });
    
    console.log('Response status:', response.status);
    console.log('Response statusText:', response.statusText);
    
    if (!response.ok) {
      let errorMessage = 'Failed to create round robin';
      try {
        const error = await response.json();
        console.log('Error response:', error);
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  getRoundRobin: async (tournamentId) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/round-robin`);
    
    if (!response.ok) {
      let errorMessage = 'Failed to get round robin data';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }
    
    return response.json();
  },

  updateRoundRobinMatch: async (tournamentId, matchId, result) => {
    const response = await fetch(`${API_BASE_URL}/tournaments/${tournamentId}/round-robin/matches/${matchId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(result),
    });
    
    if (!response.ok) {
      let errorMessage = 'Failed to update match result';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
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
