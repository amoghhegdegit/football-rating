import React, { useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Match, Club } from '../types';
import { Calendar, Clock, MapPin, Users, Filter, Search, ChevronLeft, ChevronRight } from 'lucide-react';

const MatchesContainer = styled.div`
  padding: 2rem 0;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: #666;
  font-size: 1.1rem;
`;

const FiltersContainer = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  margin-bottom: 2rem;
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 1rem;
  align-items: end;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const SearchContainer = styled.div`
  position: relative;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
`;

const FilterSelect = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  cursor: pointer;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const DateNavigation = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 1rem 1.5rem;
  margin-bottom: 2rem;
`;

const NavButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: #f8f9fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #e9ecef;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const DateDisplay = styled.div`
  flex: 1;
  text-align: center;
  font-weight: 600;
  color: #333;
  font-size: 1.1rem;
`;

const MatchesGrid = styled.div`
  display: grid;
  gap: 1rem;
`;

const MatchCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }
`;

const MatchHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f0f0f0;
`;

const MatchInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  color: #666;
  font-size: 0.9rem;
`;

const MatchStatus = styled.span<{ status: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  
  ${props => {
    switch (props.status) {
      case 'finished':
        return 'background: #d4edda; color: #155724;';
      case 'live':
        return 'background: #f8d7da; color: #721c24; animation: pulse 2s infinite;';
      case 'scheduled':
        return 'background: #d1ecf1; color: #0c5460;';
      default:
        return 'background: #e2e3e5; color: #383d41;';
    }
  }}
  
  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.7; }
    100% { opacity: 1; }
  }
`;

const MatchContent = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 1rem;
  align-items: center;
`;

const TeamSection = styled.div<{ align?: 'left' | 'right' }>`
  display: flex;
  align-items: center;
  gap: 1rem;
  ${props => props.align === 'right' ? 'flex-direction: row-reverse; text-align: right;' : ''}
`;

const TeamLogo = styled.div`
  width: 48px;
  height: 48px;
  background: #667eea;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  flex-shrink: 0;
`;

const TeamInfo = styled.div`
  flex: 1;
`;

const TeamName = styled(Link)`
  font-weight: 600;
  color: #333;
  text-decoration: none;
  font-size: 1.1rem;
  
  &:hover {
    color: #667eea;
    text-decoration: none;
  }
`;

const TeamLeague = styled.div`
  color: #666;
  font-size: 0.9rem;
  margin-top: 0.25rem;
`;

const ScoreSection = styled.div`
  text-align: center;
  padding: 0 1rem;
`;

const Score = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 0.5rem;
`;

const MatchTime = styled.div`
  color: #666;
  font-size: 0.9rem;
`;

const NoMatches = styled.div`
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.1rem;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.1rem;
`;

const Matches: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Mock data for demonstration
  const mockMatches: Match[] = [
    {
      id: '1',
      home_club_id: '1',
      away_club_id: '2',
      league_id: '1',
      match_date: '2024-01-15T15:00:00Z',
      season: '2023-24',
      home_score: 2,
      away_score: 1,
      status: 'finished',
      venue: 'Santiago Bernabéu',
      attendance: 75000,
      home_club: {
        id: '1',
        name: 'Real Madrid CF',
        short_name: 'RMA',
        league_id: '1',
        city: 'Madrid',
        country: 'Spain',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      away_club: {
        id: '2',
        name: 'FC Barcelona',
        short_name: 'BAR',
        league_id: '1',
        city: 'Barcelona',
        country: 'Spain',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      league: {
        id: '1',
        name: 'La Liga',
        country: 'Spain',
        level: 1,
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    },
    {
      id: '2',
      home_club_id: '3',
      away_club_id: '4',
      league_id: '2',
      match_date: '2024-01-15T17:30:00Z',
      season: '2023-24',
      home_score: undefined,
      away_score: undefined,
      status: 'live',
      venue: 'Old Trafford',
      attendance: undefined,
      home_club: {
        id: '3',
        name: 'Manchester United FC',
        short_name: 'MUN',
        league_id: '2',
        city: 'Manchester',
        country: 'England',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      away_club: {
        id: '4',
        name: 'Liverpool FC',
        short_name: 'LIV',
        league_id: '2',
        city: 'Liverpool',
        country: 'England',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      league: {
        id: '2',
        name: 'Premier League',
        country: 'England',
        level: 1,
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    },
    {
      id: '3',
      home_club_id: '5',
      away_club_id: '6',
      league_id: '2',
      match_date: '2024-01-16T20:00:00Z',
      season: '2023-24',
      home_score: undefined,
      away_score: undefined,
      status: 'scheduled',
      venue: 'Stamford Bridge',
      attendance: undefined,
      home_club: {
        id: '5',
        name: 'Chelsea FC',
        short_name: 'CHE',
        league_id: '2',
        city: 'London',
        country: 'England',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      away_club: {
        id: '6',
        name: 'Arsenal FC',
        short_name: 'ARS',
        league_id: '2',
        city: 'London',
        country: 'England',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      league: {
        id: '2',
        name: 'Premier League',
        country: 'England',
        level: 1,
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    }
  ];

  const filteredMatches = mockMatches.filter(match => {
    const matchesSearch = searchTerm === '' || 
      match.home_club?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      match.away_club?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      match.league?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || match.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const formatMatchDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatMatchTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const getScoreDisplay = (match: Match) => {
    if (match.status === 'scheduled') {
      return 'vs';
    }
    if (match.home_score !== null && match.away_score !== null) {
      return `${match.home_score} - ${match.away_score}`;
    }
    if (match.status === 'live') {
      return '0 - 0';
    }
    return 'vs';
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'finished':
        return 'Full Time';
      case 'live':
        return 'Live';
      case 'scheduled':
        return 'Scheduled';
      default:
        return status;
    }
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(newDate);
  };

  const formatSelectedDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <MatchesContainer>
      <Header>
        <Title>Matches</Title>
        <Subtitle>Live scores, fixtures, and results from football leagues worldwide</Subtitle>
      </Header>

      <FiltersContainer>
        <FiltersGrid>
          <SearchContainer>
            <SearchIcon size={20} />
            <SearchInput
              type="text"
              placeholder="Search teams or leagues..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
          <FilterSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Matches</option>
            <option value="live">Live</option>
            <option value="finished">Finished</option>
            <option value="scheduled">Scheduled</option>
          </FilterSelect>
        </FiltersGrid>
      </FiltersContainer>

      <DateNavigation>
        <NavButton onClick={() => navigateDate('prev')}>
          <ChevronLeft size={20} />
        </NavButton>
        <DateDisplay>{formatSelectedDate(selectedDate)}</DateDisplay>
        <NavButton onClick={() => navigateDate('next')}>
          <ChevronRight size={20} />
        </NavButton>
      </DateNavigation>

      {filteredMatches.length === 0 ? (
        <NoMatches>
          No matches found for the selected criteria.
        </NoMatches>
      ) : (
        <MatchesGrid>
          {filteredMatches.map((match) => (
            <MatchCard key={match.id}>
              <MatchHeader>
                <MatchInfo>
                  <Calendar size={16} />
                  {formatMatchDate(match.match_date)}
                  <Clock size={16} />
                  {formatMatchTime(match.match_date)}
                  {match.venue && (
                    <>
                      <MapPin size={16} />
                      {match.venue}
                    </>
                  )}
                  {match.attendance && (
                    <>
                      <Users size={16} />
                      {match.attendance.toLocaleString()}
                    </>
                  )}
                </MatchInfo>
                <MatchStatus status={match.status}>
                  {getStatusDisplay(match.status)}
                </MatchStatus>
              </MatchHeader>

              <MatchContent>
                <TeamSection>
                  <TeamLogo>
                    {match.home_club?.short_name?.substring(0, 3) || 'H'}
                  </TeamLogo>
                  <TeamInfo>
                    <TeamName to={`/clubs/${match.home_club?.id}`}>
                      {match.home_club?.name}
                    </TeamName>
                    <TeamLeague>{match.league?.name}</TeamLeague>
                  </TeamInfo>
                </TeamSection>

                <ScoreSection>
                  <Score>{getScoreDisplay(match)}</Score>
                  {match.status === 'live' && (
                    <MatchTime>45' + 2</MatchTime>
                  )}
                </ScoreSection>

                <TeamSection align="right">
                  <TeamLogo>
                    {match.away_club?.short_name?.substring(0, 3) || 'A'}
                  </TeamLogo>
                  <TeamInfo>
                    <TeamName to={`/clubs/${match.away_club?.id}`}>
                      {match.away_club?.name}
                    </TeamName>
                    <TeamLeague>{match.league?.name}</TeamLeague>
                  </TeamInfo>
                </TeamSection>
              </MatchContent>
            </MatchCard>
          ))}
        </MatchesGrid>
      )}
    </MatchesContainer>
  );
};

export default Matches;