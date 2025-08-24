import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Club, ClubFilters } from '../types';
import { Search, Building, MapPin, Calendar, Users, Trophy } from 'lucide-react';

const ClubsContainer = styled.div`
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
  grid-template-columns: 2fr 1fr 1fr;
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

const ClubsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
`;

const ClubCard = styled(Link)`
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

const ClubHeader = styled.div`
  height: 120px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  position: relative;
`;

const ClubLogo = styled.div`
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
`;

const ClubInfo = styled.div`
  padding: 1.5rem;
`;

const ClubName = styled.h3`
  font-size: 1.3rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #333;
`;

const ClubShortName = styled.span`
  background: #667eea;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  margin-bottom: 1rem;
  display: inline-block;
`;

const ClubDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const ClubDetail = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #666;
`;

const StadiumInfo = styled.div`
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  margin-top: 1rem;
`;

const StadiumName = styled.div`
  font-weight: 600;
  color: #333;
  margin-bottom: 0.25rem;
`;

const StadiumCapacity = styled.div`
  font-size: 0.9rem;
  color: #666;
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

const Clubs: React.FC = () => {
  const [filters, setFilters] = useState<ClubFilters>({
    search: '',
    country: '',
    page: 1,
    limit: 12
  });

  // Mock data for demonstration
  const mockClubs: Club[] = [
    {
      id: '1',
      name: 'Real Madrid CF',
      short_name: 'RMA',
      league_id: '1',
      city: 'Madrid',
      country: 'Spain',
      founded_year: 1902,
      stadium_name: 'Santiago Bernabéu',
      stadium_capacity: 81044,
      website_url: 'https://www.realmadrid.com',
      is_active: true,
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
      name: 'FC Barcelona',
      short_name: 'BAR',
      league_id: '1',
      city: 'Barcelona',
      country: 'Spain',
      founded_year: 1899,
      stadium_name: 'Camp Nou',
      stadium_capacity: 99354,
      website_url: 'https://www.fcbarcelona.com',
      is_active: true,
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
      id: '3',
      name: 'Manchester United FC',
      short_name: 'MUN',
      league_id: '2',
      city: 'Manchester',
      country: 'England',
      founded_year: 1878,
      stadium_name: 'Old Trafford',
      stadium_capacity: 74310,
      website_url: 'https://www.manutd.com',
      is_active: true,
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
      id: '4',
      name: 'Bayern Munich',
      short_name: 'BAY',
      league_id: '3',
      city: 'Munich',
      country: 'Germany',
      founded_year: 1900,
      stadium_name: 'Allianz Arena',
      stadium_capacity: 75000,
      website_url: 'https://fcbayern.com',
      is_active: true,
      league: {
        id: '3',
        name: 'Bundesliga',
        country: 'Germany',
        level: 1,
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    }
  ];

  const filteredClubs = mockClubs.filter(club => {
    const matchesSearch = !filters.search || 
      club.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      club.city.toLowerCase().includes(filters.search.toLowerCase()) ||
      club.league?.name.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesCountry = !filters.country || club.country === filters.country;
    
    return matchesSearch && matchesCountry;
  });

  const handleFilterChange = (key: keyof ClubFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const countries = ['Spain', 'England', 'Germany', 'Italy', 'France', 'Netherlands', 'Portugal'];

  const formatCapacity = (capacity: number) => {
    return capacity.toLocaleString();
  };

  return (
    <ClubsContainer>
      <Header>
        <Title>Clubs</Title>
        <Subtitle>Explore football clubs from top leagues around the world</Subtitle>
      </Header>

      <FiltersContainer>
        <FiltersGrid>
          <FilterGroup>
            <FilterLabel>Search Clubs</FilterLabel>
            <SearchInput
              type="text"
              placeholder="Search by name, city, or league..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </FilterGroup>
          
          <FilterGroup>
            <FilterLabel>Country</FilterLabel>
            <Select
              value={filters.country}
              onChange={(e) => handleFilterChange('country', e.target.value)}
            >
              <option value="">All Countries</option>
              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </Select>
          </FilterGroup>
        </FiltersGrid>
      </FiltersContainer>

      {filteredClubs.length === 0 ? (
        <NoResults>
          No clubs found matching your criteria. Try adjusting your filters.
        </NoResults>
      ) : (
        <ClubsGrid>
          {filteredClubs.map((club) => (
            <ClubCard key={club.id} to={`/clubs/${club.id}`}>
              <ClubHeader>
                <ClubLogo>
                  <Building size={24} />
                </ClubLogo>
              </ClubHeader>
              <ClubInfo>
                <ClubName>{club.name}</ClubName>
                <ClubShortName>{club.short_name}</ClubShortName>
                <ClubDetails>
                  <ClubDetail>
                    <MapPin size={16} />
                    {club.city}, {club.country}
                  </ClubDetail>
                  {club.founded_year && (
                    <ClubDetail>
                      <Calendar size={16} />
                      Founded {club.founded_year}
                    </ClubDetail>
                  )}
                  {club.league && (
                    <ClubDetail>
                      <Trophy size={16} />
                      {club.league.name}
                    </ClubDetail>
                  )}
                </ClubDetails>
                {club.stadium_name && (
                  <StadiumInfo>
                    <StadiumName>{club.stadium_name}</StadiumName>
                    {club.stadium_capacity && (
                      <StadiumCapacity>
                        Capacity: {formatCapacity(club.stadium_capacity)}
                      </StadiumCapacity>
                    )}
                  </StadiumInfo>
                )}
              </ClubInfo>
            </ClubCard>
          ))}
        </ClubsGrid>
      )}
    </ClubsContainer>
  );
};

export default Clubs;