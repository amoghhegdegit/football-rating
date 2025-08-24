import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const apiService = {
  // Health check
  health: () => api.get('/health'),
  
  // Players
  getPlayers: (params?: any) => api.get('/players', { params }),
  getPlayer: (id: string) => api.get(`/players/${id}`),
  getPlayerStats: (id: string, params?: any) => api.get(`/players/${id}/stats`, { params }),
  searchPlayers: (query: string) => api.get(`/players/search?q=${query}`),
  
  // Clubs
  getClubs: (params?: any) => api.get('/clubs', { params }),
  getClub: (id: string) => api.get(`/clubs/${id}`),
  getClubSquad: (id: string) => api.get(`/clubs/${id}/squad`),
  getClubTransfers: (id: string, params?: any) => api.get(`/clubs/${id}/transfers`, { params }),
  
  // Leagues
  getLeagues: (params?: any) => api.get('/leagues', { params }),
  getLeague: (id: string) => api.get(`/leagues/${id}`),
  getLeagueStandings: (id: string, season?: string) => api.get(`/leagues/${id}/standings`, { params: { season } }),
  
  // Matches
  getMatches: (params?: any) => api.get('/matches', { params }),
  getMatch: (id: string) => api.get(`/matches/${id}`),
  getUpcomingMatches: (params?: any) => api.get('/matches/upcoming', { params }),
  getRecentResults: (params?: any) => api.get('/matches/recent', { params }),
  
  // Transfers
  getTransfers: (params?: any) => api.get('/transfers', { params }),
  getTransfer: (id: string) => api.get(`/transfers/${id}`),
  getRecentTransfers: (params?: any) => api.get('/transfers/recent', { params }),
  getTransferRumors: (params?: any) => api.get('/transfers/rumors', { params }),
  getTransferStats: (params?: any) => api.get('/transfers/stats', { params }),
  
  // Auth
  login: (credentials: { username: string; password: string }) => api.post('/auth/login', credentials),
  register: (userData: any) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  
  // Contributions
  getContributions: (params?: any) => api.get('/contributions', { params }),
  createContribution: (data: any) => api.post('/contributions', data),
  getUserStats: () => api.get('/contributions/user/stats'),
};

export default api;