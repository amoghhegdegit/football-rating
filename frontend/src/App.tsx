import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import styled from 'styled-components';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Home from './pages/Home';
import Players from './pages/Players';
import PlayerProfile from './pages/PlayerProfile';
import Clubs from './pages/Clubs';
import ClubProfile from './pages/ClubProfile';
import Matches from './pages/Matches';
import Standings from './pages/Standings';
import Transfers from './pages/Transfers';
import TransferHistory from './pages/TransferHistory';
import MarketInsights from './pages/MarketInsights';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPlayers from './pages/admin/AdminPlayers';
import AdminClubs from './pages/admin/AdminClubs';
import AdminMatches from './pages/admin/AdminMatches';
import AdminTransfers from './pages/admin/AdminTransfers';
import AdminLeagues from './pages/admin/AdminLeagues';
import './App.css';

const queryClient = new QueryClient();

const AppContainer = styled.div`
  min-height: 100vh;
  background-color: #f5f5f5;
`;

const MainContent = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <AppContainer>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Routes with header */}
              <Route path="/*" element={
                <>
                  <Header />
                  <MainContent>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/players" element={<Players />} />
                      <Route path="/players/:id" element={<PlayerProfile />} />
                      <Route path="/clubs" element={<Clubs />} />
                      <Route path="/clubs/:id" element={<ClubProfile />} />
                      <Route path="/matches" element={<Matches />} />
                      <Route path="/standings" element={<Standings />} />
                      <Route path="/transfers" element={<Transfers />} />
                      <Route path="/transfers/player/:playerId" element={<TransferHistory />} />
                      <Route path="/market-insights" element={<MarketInsights />} />
                      
                      {/* Protected user routes */}
                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <Profile />
                        </ProtectedRoute>
                      } />
                      
                      {/* Protected admin routes */}
                      <Route path="/admin" element={
                        <ProtectedRoute requireAdmin>
                          <AdminDashboard />
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/players" element={
                        <ProtectedRoute requireAdmin>
                          <AdminPlayers />
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/clubs" element={
                        <ProtectedRoute requireAdmin>
                          <AdminClubs />
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/matches" element={
                        <ProtectedRoute requireAdmin>
                          <AdminMatches />
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/transfers" element={
                        <ProtectedRoute requireAdmin>
                          <AdminTransfers />
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/leagues" element={
                        <ProtectedRoute requireAdmin>
                          <AdminLeagues />
                        </ProtectedRoute>
                      } />
                    </Routes>
                  </MainContent>
                </>
              } />
            </Routes>
          </AppContainer>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
