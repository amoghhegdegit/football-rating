import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Club, League } from '../types';
import { Trophy, TrendingUp, TrendingDown, Minus, Filter, Search, RefreshCw, BarChart3 } from 'lucide-react';

interface Standing {
  id: number;
  position: number;
  club: Club;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
  home_wins: number;
  home_draws: number;
  home_losses: number;
  away_wins: number;
  away_draws: number;
  away_losses: number;
}

interface StandingsResponse {
  standings: Standing[];
  meta: {
    total_teams: number;
    season: string;
    last_updated: string;
    auto_calculated: boolean;
  };
}

const StandingsContainer = styled.div`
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
  grid-template-columns: 1fr auto;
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

const LeagueSelect = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  cursor: pointer;
  transition: border-color 0.3s ease;
  min-width: 200px;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const StandingsTable = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const TableHeader = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  font-size: 1.1rem;
`;

const Table = styled.div`
  overflow-x: auto;
`;

const TableRow = styled.div<{ isHeader?: boolean; position?: number }>`
  display: grid;
  grid-template-columns: 60px 1fr 60px 60px 60px 60px 80px 80px 80px 80px 120px;
  gap: 1rem;
  padding: 1rem 1.5rem;
  align-items: center;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s ease;
  
  ${props => props.isHeader && `
    background: #f8f9fa;
    font-weight: 600;
    color: #333;
    border-bottom: 2px solid #e2e8f0;
  `}
  
  ${props => !props.isHeader && `
    &:hover {
      background: #f8f9fa;
    }
  `}
  
  ${props => props.position && props.position <= 4 && `
    border-left: 4px solid #28a745;
  `}
  
  ${props => props.position && props.position >= 5 && props.position <= 6 && `
    border-left: 4px solid #ffc107;
  `}
  
  ${props => props.position && props.position >= 18 && `
    border-left: 4px solid #dc3545;
  `}
  
  @media (max-width: 1200px) {
    grid-template-columns: 50px 1fr 50px 50px 50px 50px 70px 70px 70px 70px 100px;
    gap: 0.5rem;
    padding: 1rem;
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 40px 1fr 40px 40px 40px 60px 80px;
    gap: 0.25rem;
    padding: 0.75rem 0.5rem;
  }
`;

const Position = styled.div<{ position: number }>`
  font-weight: bold;
  text-align: center;
  
  ${props => {
    if (props.position <= 4) return 'color: #28a745;';
    if (props.position >= 5 && props.position <= 6) return 'color: #ffc107;';
    if (props.position >= 18) return 'color: #dc3545;';
    return 'color: #333;';
  }}
`;

const ClubInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 0;
`;

const ClubLogo = styled.div`
  width: 32px;
  height: 32px;
  background: #667eea;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 0.8rem;
  flex-shrink: 0;
`;

const ClubName = styled(Link)`
  font-weight: 600;
  color: #333;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  
  &:hover {
    color: #667eea;
    text-decoration: none;
  }
  
  @media (max-width: 768px) {
    font-size: 0.9rem;
  }
`;

const StatCell = styled.div`
  text-align: center;
  font-weight: 500;
  
  @media (max-width: 768px) {
    font-size: 0.9rem;
  }
`;

const PointsCell = styled(StatCell)`
  font-weight: bold;
  color: #333;
  font-size: 1.1rem;
`;

const FormContainer = styled.div`
  display: flex;
  gap: 0.25rem;
  justify-content: center;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const FormBadge = styled.div<{ result: string }>`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: bold;
  color: white;
  
  ${props => {
    switch (props.result) {
      case 'W':
        return 'background: #28a745;';
      case 'D':
        return 'background: #ffc107; color: #333;';
      case 'L':
        return 'background: #dc3545;';
      default:
        return 'background: #6c757d;';
    }
  }}
`;

const Legend = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  margin-top: 2rem;
`;

const LegendTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 1rem;
`;

const LegendGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const LegendColor = styled.div<{ color: string }>`
  width: 16px;
  height: 16px;
  background: ${props => props.color};
  border-radius: 2px;
`;

const LegendText = styled.span`
  color: #666;
  font-size: 0.9rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  height: 200px;
  font-size: 1rem;
  color: #666;
  
  .animate-spin {
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #dc3545;
  font-size: 1.1rem;
`;

const RefreshButton = styled.button<{ isRefreshing?: boolean }>`
  padding: 0.75rem 1rem;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  margin: 0 auto;
  
  &:hover {
    background: #5a67d8;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  .animate-spin {
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const LastUpdated = styled.div`
  padding: 1rem 1.5rem;
  background: #f8f9fa;
  border-top: 1px solid #e2e8f0;
  font-size: 0.9rem;
  color: #666;
  text-align: center;
`;

const NoData = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
  font-style: italic;
  grid-column: 1 / -1;
`;

const HiddenOnMobile = styled.div`
  @media (max-width: 768px) {
    display: none;
  }
`;



const Standings: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [standings, setStandings] = useState<Standing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<StandingsResponse['meta'] | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { leagueId } = useParams();
  
  const season = searchParams.get('season') || '2024-25';
  const selectedLeagueId = leagueId || searchParams.get('league_id') || '1';
  
  const fetchStandings = async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        league_id: selectedLeagueId,
        season: season
      });
      
      if (refresh) {
        params.append('refresh', 'true');
      }

      const response = await fetch(`/api/standings?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch standings');
      }

      const data: StandingsResponse = await response.json();
      setStandings(data.standings);
      setMeta(data.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStandings();
  }, [selectedLeagueId, season]);

  const handleSeasonChange = (newSeason: string) => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      newParams.set('season', newSeason);
      return newParams;
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const filteredStandings = standings.filter(entry => {
    const matchesSearch = searchTerm === '' || 
      entry.club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.club.short_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  if (loading) {
    return (
      <StandingsContainer>
        <LoadingSpinner>
          <RefreshCw className="animate-spin" size={20} />
          Loading standings...
        </LoadingSpinner>
      </StandingsContainer>
    );
  }

  if (error) {
    return (
      <StandingsContainer>
        <ErrorMessage>
          Error: {error}
        </ErrorMessage>
        <RefreshButton onClick={() => fetchStandings()}>
          <RefreshCw size={16} />
          Retry
        </RefreshButton>
      </StandingsContainer>
    );
  }

  const tableHeaders = [
    'Pos',
    'Club',
    'P',
    'W',
    'D',
    'L',
    'GF',
    'GA',
    'GD',
    'Pts',
    'Form'
  ];

  const mobileHeaders = [
    'Pos',
    'Club',
    'P',
    'W',
    'D',
    'L',
    'Pts'
  ];

  return (
    <StandingsContainer>
      <Header>
        <Title>League Standings</Title>
        <Subtitle>Current league tables and team rankings</Subtitle>
      </Header>

      <FiltersContainer>
        <FiltersGrid>
          <SearchContainer>
            <SearchIcon size={20} />
            <SearchInput
              type="text"
              placeholder="Search clubs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <LeagueSelect
              value={season}
              onChange={(e) => handleSeasonChange(e.target.value)}
            >
              <option value="2024-25">2024-25 Season</option>
              <option value="2023-24">2023-24 Season</option>
              <option value="2022-23">2022-23 Season</option>
            </LeagueSelect>
            <RefreshButton 
              onClick={() => fetchStandings(true)} 
              disabled={refreshing}
              isRefreshing={refreshing}
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </RefreshButton>
          </div>
        </FiltersGrid>
      </FiltersContainer>

      <StandingsTable>
        <TableHeader>
          <Trophy size={24} />
          League Table
          {meta && (
            <span style={{ marginLeft: 'auto', fontSize: '0.9rem', opacity: 0.9 }}>
              {meta.total_teams} teams • Season {meta.season}
            </span>
          )}
        </TableHeader>
        
        <Table>
          <TableRow isHeader>
            {tableHeaders.map((header, index) => (
              <StatCell key={header}>
                <HiddenOnMobile>
                  {header}
                </HiddenOnMobile>
                {index < mobileHeaders.length && (
                  <div className="mobile-only">
                    {mobileHeaders[index]}
                  </div>
                )}
              </StatCell>
            ))}
          </TableRow>
          
          {filteredStandings.length === 0 ? (
            <NoData>
              No clubs found for the selected criteria.
            </NoData>
          ) : (
            filteredStandings.map((entry) => (
              <TableRow key={entry.id} position={entry.position}>
                <Position position={entry.position}>
                  {entry.position}
                </Position>
                
                <ClubInfo>
                  <ClubLogo>
                    {entry.club.short_name?.substring(0, 3) || entry.club.name.substring(0, 3)}
                  </ClubLogo>
                  <ClubName to={`/clubs/${entry.club.id}`}>
                    {entry.club.name}
                  </ClubName>
                </ClubInfo>
                
                <StatCell>{entry.matches_played}</StatCell>
                <StatCell>{entry.wins}</StatCell>
                <StatCell>{entry.draws}</StatCell>
                <StatCell>{entry.losses}</StatCell>
                
                <HiddenOnMobile>
                  <StatCell>{entry.goals_for}</StatCell>
                </HiddenOnMobile>
                <HiddenOnMobile>
                  <StatCell>{entry.goals_against}</StatCell>
                </HiddenOnMobile>
                <HiddenOnMobile>
                  <StatCell>
                    {entry.goal_difference > 0 ? '+' : ''}{entry.goal_difference}
                  </StatCell>
                </HiddenOnMobile>
                
                <PointsCell>{entry.points}</PointsCell>
                
                <HiddenOnMobile>
                  <StatCell style={{ fontSize: '0.8rem' }}>
                    {entry.home_wins}-{entry.home_draws}-{entry.home_losses} / {entry.away_wins}-{entry.away_draws}-{entry.away_losses}
                  </StatCell>
                </HiddenOnMobile>
              </TableRow>
            ))
          )}
        </Table>
        {meta?.last_updated && (
          <LastUpdated>
            Last updated: {formatDate(meta.last_updated)}
            {meta.auto_calculated && ' (Auto-calculated from match results)'}
          </LastUpdated>
        )}
      </StandingsTable>

      <Legend>
        <LegendTitle>Qualification Legend</LegendTitle>
        <LegendGrid>
          <LegendItem>
            <LegendColor color="#28a745" />
            <LegendText>Champions League (1-4)</LegendText>
          </LegendItem>
          <LegendItem>
            <LegendColor color="#ffc107" />
            <LegendText>Europa League (5-6)</LegendText>
          </LegendItem>
          <LegendItem>
            <LegendColor color="#dc3545" />
            <LegendText>Relegation (18-20)</LegendText>
          </LegendItem>
        </LegendGrid>
      </Legend>
    </StandingsContainer>
  );
};

export default Standings;