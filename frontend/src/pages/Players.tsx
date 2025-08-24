import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Player, PlayerFilters } from '../types';
import { Search, Filter, User, MapPin, Calendar } from 'lucide-react';

const PlayersContainer = styled.div`
  padding: 2rem 0;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 1rem;
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 2rem;
`;

const FiltersContainer = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 1rem;
  align-items: end;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const FilterLabel = styled.label`
  font-size: 0.9rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 0.5rem;
`;

const SearchInput = styled.input`
  padding: 0.75rem 1rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const Select = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const PlayersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
`;

const PlayerCard = styled(Link)`
  display: block;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
    text-decoration: none;
    color: inherit;
  }
`;

const PlayerImage = styled.div`
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const PlayerInfo = styled.div`
  padding: 1.5rem;
`;

const PlayerName = styled.h3`
  font-size: 1.3rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #333;
`;

const PlayerDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const PlayerDetail = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #666;
`;

const Position = styled.span`
  background: #667eea;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  align-self: flex-start;
  margin-top: 0.5rem;
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.1rem;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: #e74c3c;
  font-size: 1.1rem;
`;

const NoResults = styled.div`
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.1rem;
`;

const Players: React.FC = () => {
  const [filters, setFilters] = useState<PlayerFilters>({
    search: '',
    position: '',
    nationality: '',
    page: 1,
    limit: 12
  });

  // Mock data for demonstration
  const mockPlayers: Player[] = [
    {
      id: '1',
      first_name: 'Lionel',
      last_name: 'Messi',
      full_name: 'Lionel Andrés Messi',
      date_of_birth: '1987-06-24',
      nationality: 'Argentina',
      position: 'RW',
      jersey_number: 10,
      height: 170,
      weight: 72,
      preferred_foot: 'Left',
      is_active: true,
      age: 36,
      club: {
        id: '1',
        name: 'Inter Miami CF',
        short_name: 'MIA',
        league_id: '1',
        city: 'Miami',
        country: 'USA',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    },
    {
      id: '2',
      first_name: 'Cristiano',
      last_name: 'Ronaldo',
      full_name: 'Cristiano Ronaldo dos Santos Aveiro',
      date_of_birth: '1985-02-05',
      nationality: 'Portugal',
      position: 'ST',
      jersey_number: 7,
      height: 187,
      weight: 84,
      preferred_foot: 'Right',
      is_active: true,
      age: 39,
      club: {
        id: '2',
        name: 'Al Nassr FC',
        short_name: 'NAS',
        league_id: '2',
        city: 'Riyadh',
        country: 'Saudi Arabia',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    },
    {
      id: '3',
      first_name: 'Kylian',
      last_name: 'Mbappé',
      full_name: 'Kylian Mbappé Lottin',
      date_of_birth: '1998-12-20',
      nationality: 'France',
      position: 'ST',
      jersey_number: 9,
      height: 178,
      weight: 73,
      preferred_foot: 'Right',
      is_active: true,
      age: 25,
      club: {
        id: '3',
        name: 'Real Madrid CF',
        short_name: 'RMA',
        league_id: '3',
        city: 'Madrid',
        country: 'Spain',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    }
  ];

  const filteredPlayers = mockPlayers.filter(player => {
    const matchesSearch = !filters.search || 
      player.full_name.toLowerCase().includes(filters.search.toLowerCase()) ||
      player.nationality.toLowerCase().includes(filters.search.toLowerCase()) ||
      player.club?.name.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesPosition = !filters.position || player.position === filters.position;
    const matchesNationality = !filters.nationality || player.nationality === filters.nationality;
    
    return matchesSearch && matchesPosition && matchesNationality;
  });

  const handleFilterChange = (key: keyof PlayerFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const positions = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'CF', 'ST'];
  const nationalities = ['Argentina', 'Brazil', 'France', 'Germany', 'Italy', 'Portugal', 'Spain', 'England'];

  return (
    <PlayersContainer>
      <Header>
        <Title>Players</Title>
        <Subtitle>Explore detailed profiles of football players from leagues around the world</Subtitle>
      </Header>

      <FiltersContainer>
        <FiltersGrid>
          <FilterGroup>
            <FilterLabel>Search Players</FilterLabel>
            <SearchInput
              type="text"
              placeholder="Search by name, nationality, or club..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </FilterGroup>
          
          <FilterGroup>
            <FilterLabel>Position</FilterLabel>
            <Select
              value={filters.position}
              onChange={(e) => handleFilterChange('position', e.target.value)}
            >
              <option value="">All Positions</option>
              {positions.map(position => (
                <option key={position} value={position}>{position}</option>
              ))}
            </Select>
          </FilterGroup>
          
          <FilterGroup>
            <FilterLabel>Nationality</FilterLabel>
            <Select
              value={filters.nationality}
              onChange={(e) => handleFilterChange('nationality', e.target.value)}
            >
              <option value="">All Countries</option>
              {nationalities.map(nationality => (
                <option key={nationality} value={nationality}>{nationality}</option>
              ))}
            </Select>
          </FilterGroup>
        </FiltersGrid>
      </FiltersContainer>

      {filteredPlayers.length === 0 ? (
        <NoResults>
          No players found matching your criteria. Try adjusting your filters.
        </NoResults>
      ) : (
        <PlayersGrid>
          {filteredPlayers.map((player) => (
            <PlayerCard key={player.id} to={`/players/${player.id}`}>
              <PlayerImage>
                <User size={48} />
              </PlayerImage>
              <PlayerInfo>
                <PlayerName>{player.full_name}</PlayerName>
                <PlayerDetails>
                  <PlayerDetail>
                    <MapPin size={16} />
                    {player.nationality}
                  </PlayerDetail>
                  <PlayerDetail>
                    <Calendar size={16} />
                    {player.age} years old
                  </PlayerDetail>
                  {player.club && (
                    <PlayerDetail>
                      <User size={16} />
                      {player.club.name}
                    </PlayerDetail>
                  )}
                  {player.jersey_number && (
                    <PlayerDetail>
                      #{player.jersey_number}
                    </PlayerDetail>
                  )}
                </PlayerDetails>
                <Position>{player.position}</Position>
              </PlayerInfo>
            </PlayerCard>
          ))}
        </PlayersGrid>
      )}
    </PlayersContainer>
  );
};

export default Players;