import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Plus, Edit, MapPin, Trophy, Calendar, Users } from 'lucide-react';
import { League } from '../../types';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const BackLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #3182ce;
  text-decoration: none;
  font-weight: 500;

  &:hover {
    color: #2c5aa0;
  }
`;

const Title = styled.h1`
  color: #1a365d;
  font-size: 2rem;
  margin: 0;
`;

const AddButton = styled.button`
  background: #3182ce;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background-color 0.2s;

  &:hover {
    background: #2c5aa0;
  }
`;

const FilterContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const SearchInput = styled.input`
  padding: 0.5rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 1rem;
  min-width: 250px;

  &:focus {
    outline: none;
    border-color: #3182ce;
  }
`;

const FilterSelect = styled.select`
  padding: 0.5rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #3182ce;
  }
`;

const LeagueGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
`;

const LeagueCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const LeagueHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const LeagueInfo = styled.div`
  flex: 1;
`;

const LeagueName = styled.h3`
  color: #1a365d;
  font-size: 1.2rem;
  margin: 0 0 0.25rem 0;
`;

const LeagueCountry = styled.span`
  color: #718096;
  font-size: 0.9rem;
  font-weight: 500;
`;

const LeagueDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 1rem;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #4a5568;
  font-size: 0.9rem;
`;

const LevelBadge = styled.span<{ level: number }>`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  
  ${props => {
    switch (props.level) {
      case 1:
        return 'background: #f0fff4; color: #38a169;';
      case 2:
        return 'background: #fffaf0; color: #d69e2e;';
      case 3:
        return 'background: #ebf8ff; color: #3182ce;';
      default:
        return 'background: #f7fafc; color: #4a5568;';
    }
  }}
`;

const StatusBadge = styled.span<{ isActive: boolean }>`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  
  ${props => props.isActive ? `
    background: #f0fff4;
    color: #38a169;
  ` : `
    background: #fed7d7;
    color: #e53e3e;
  `}
`;

const ActionButton = styled.button`
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  color: #3182ce;

  &:hover {
    background: #ebf8ff;
    border-color: #3182ce;
  }
`;

const Modal = styled.div<{ isOpen: boolean }>`
  display: ${props => props.isOpen ? 'flex' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ModalTitle = styled.h2`
  color: #1a365d;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #a0aec0;

  &:hover {
    color: #4a5568;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  color: #4a5568;
  font-weight: 500;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #3182ce;
  }
`;

const Select = styled.select`
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #3182ce;
  }
`;

const TextArea = styled.textarea`
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: #3182ce;
  }
`;

const FormActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  ${props => props.variant === 'primary' ? `
    background: #3182ce;
    color: white;
    border: none;

    &:hover {
      background: #2c5aa0;
    }
  ` : `
    background: white;
    color: #4a5568;
    border: 2px solid #e2e8f0;

    &:hover {
      background: #f7fafc;
    }
  `}
`;

const AdminLeagues: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLeague, setEditingLeague] = useState<League | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    country: '',
    logo_url: '',
    level: '1',
    season_start: '',
    season_end: '',
    teams_count: '',
    description: '',
    is_active: true
  });

  // Mock leagues data
  const mockLeagues: League[] = [
    {
      id: '1',
      name: 'La Liga',
      country: 'Spain',
      logo_url: '/logos/laliga.png',
      level: 1,
      is_active: true,
      created_at: '',
      updated_at: ''
    },
    {
      id: '2',
      name: 'Premier League',
      country: 'England',
      logo_url: '/logos/premier-league.png',
      level: 1,
      is_active: true,
      created_at: '',
      updated_at: ''
    },
    {
      id: '3',
      name: 'Ligue 1',
      country: 'France',
      logo_url: '/logos/ligue1.png',
      level: 1,
      is_active: true,
      created_at: '',
      updated_at: ''
    },
    {
      id: '4',
      name: 'Serie A',
      country: 'Italy',
      logo_url: '/logos/serie-a.png',
      level: 1,
      is_active: true,
      created_at: '',
      updated_at: ''
    },
    {
      id: '5',
      name: 'Bundesliga',
      country: 'Germany',
      logo_url: '/logos/bundesliga.png',
      level: 1,
      is_active: true,
      created_at: '',
      updated_at: ''
    },
    {
      id: '6',
      name: 'Championship',
      country: 'England',
      logo_url: '/logos/championship.png',
      level: 2,
      is_active: true,
      created_at: '',
      updated_at: ''
    }
  ];

  const filteredLeagues = mockLeagues.filter(league => {
    const matchesSearch = league.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         league.country.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = countryFilter === 'all' || league.country === countryFilter;
    const matchesLevel = levelFilter === 'all' || league.level.toString() === levelFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && league.is_active) ||
                         (statusFilter === 'inactive' && !league.is_active);
    
    return matchesSearch && matchesCountry && matchesLevel && matchesStatus;
  });

  const handleAddLeague = () => {
    setEditingLeague(null);
    setFormData({
      name: '',
      country: '',
      logo_url: '',
      level: '1',
      season_start: '',
      season_end: '',
      teams_count: '',
      description: '',
      is_active: true
    });
    setIsModalOpen(true);
  };

  const handleEditLeague = (league: League) => {
    setEditingLeague(league);
    setFormData({
      name: league.name,
      country: league.country,
      logo_url: league.logo_url || '',
      level: league.level.toString(),
      season_start: '',
      season_end: '',
      teams_count: '',
      description: '',
      is_active: league.is_active
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting league data:', formData);
    setIsModalOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const getUniqueCountries = () => {
    const countries = mockLeagues.map(league => league.country);
    return [...new Set(countries)].sort();
  };

  const getLevelName = (level: number) => {
    switch (level) {
      case 1: return 'Top Division';
      case 2: return 'Second Division';
      case 3: return 'Third Division';
      default: return `Division ${level}`;
    }
  };

  return (
    <Container>
      <Header>
        <BackLink to="/admin">
          <ArrowLeft size={20} />
          Back to Dashboard
        </BackLink>
        <Title>League Management</Title>
        <AddButton onClick={handleAddLeague}>
          <Plus size={20} />
          Add League
        </AddButton>
      </Header>

      <FilterContainer>
        <SearchInput
          type="text"
          placeholder="Search leagues by name or country..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <FilterSelect value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}>
          <option value="all">All Countries</option>
          {getUniqueCountries().map(country => (
            <option key={country} value={country}>{country}</option>
          ))}
        </FilterSelect>
        <FilterSelect value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
          <option value="all">All Levels</option>
          <option value="1">Top Division</option>
          <option value="2">Second Division</option>
          <option value="3">Third Division</option>
        </FilterSelect>
        <FilterSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </FilterSelect>
      </FilterContainer>

      <LeagueGrid>
        {filteredLeagues.map((league) => (
          <LeagueCard key={league.id}>
            <LeagueHeader>
              <LeagueInfo>
                <LeagueName>{league.name}</LeagueName>
                <LeagueCountry>{league.country}</LeagueCountry>
                <LeagueDetails>
                  <DetailItem>
                    <MapPin size={14} />
                    {league.country}
                  </DetailItem>
                  <DetailItem>
                    <Trophy size={14} />
                    <LevelBadge level={league.level}>
                      {getLevelName(league.level)}
                    </LevelBadge>
                  </DetailItem>
                  <DetailItem>
                    <StatusBadge isActive={league.is_active}>
                      {league.is_active ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </DetailItem>
                </LeagueDetails>
              </LeagueInfo>
              <ActionButton onClick={() => handleEditLeague(league)}>
                <Edit size={16} />
              </ActionButton>
            </LeagueHeader>
          </LeagueCard>
        ))}
      </LeagueGrid>

      <Modal isOpen={isModalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{editingLeague ? 'Edit League' : 'Add New League'}</ModalTitle>
            <CloseButton onClick={() => setIsModalOpen(false)}>×</CloseButton>
          </ModalHeader>
          <Form onSubmit={handleSubmit}>
            <FormRow>
              <FormGroup>
                <Label>League Name</Label>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>Country</Label>
                <Input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  required
                />
              </FormGroup>
            </FormRow>
            <FormRow>
              <FormGroup>
                <Label>Division Level</Label>
                <Select
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  required
                >
                  <option value="1">Top Division</option>
                  <option value="2">Second Division</option>
                  <option value="3">Third Division</option>
                  <option value="4">Fourth Division</option>
                </Select>
              </FormGroup>
              <FormGroup>
                <Label>Number of Teams</Label>
                <Input
                  type="number"
                  name="teams_count"
                  value={formData.teams_count}
                  onChange={handleInputChange}
                  min="8"
                  max="30"
                />
              </FormGroup>
            </FormRow>
            <FormRow>
              <FormGroup>
                <Label>Season Start</Label>
                <Input
                  type="date"
                  name="season_start"
                  value={formData.season_start}
                  onChange={handleInputChange}
                />
              </FormGroup>
              <FormGroup>
                <Label>Season End</Label>
                <Input
                  type="date"
                  name="season_end"
                  value={formData.season_end}
                  onChange={handleInputChange}
                />
              </FormGroup>
            </FormRow>
            <FormGroup>
              <Label>Logo URL</Label>
              <Input
                type="url"
                name="logo_url"
                value={formData.logo_url}
                onChange={handleInputChange}
                placeholder="https://"
              />
            </FormGroup>
            <FormGroup>
              <Label>Description</Label>
              <TextArea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Brief description of the league..."
              />
            </FormGroup>
            <FormGroup>
              <Label>
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleInputChange}
                  style={{ marginRight: '0.5rem' }}
                />
                Active League
              </Label>
            </FormGroup>
            <FormActions>
              <Button type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingLeague ? 'Update League' : 'Add League'}
              </Button>
            </FormActions>
          </Form>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default AdminLeagues;