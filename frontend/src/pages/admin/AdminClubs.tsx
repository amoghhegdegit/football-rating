import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Plus, Edit, MapPin, Globe, Calendar, Users } from 'lucide-react';
import { Club } from '../../types';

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

const ClubGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
`;

const ClubCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const ClubHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const ClubInfo = styled.div`
  flex: 1;
`;

const ClubName = styled.h3`
  color: #1a365d;
  font-size: 1.2rem;
  margin: 0 0 0.25rem 0;
`;

const ClubShortName = styled.span`
  color: #718096;
  font-size: 0.9rem;
  font-weight: 500;
`;

const ClubDetails = styled.div`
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

const AdminClubs: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClub, setEditingClub] = useState<Club | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    short_name: '',
    league_id: '',
    city: '',
    country: '',
    logo_url: '',
    venue: '',
    capacity: '',
    website: '',
    established_year: '',
    description: '',
    is_active: true
  });

  // Mock clubs data
  const mockClubs: Club[] = [
    {
      id: '1',
      name: 'Real Madrid CF',
      short_name: 'RMA',
      league_id: '1',
      city: 'Madrid',
      country: 'Spain',
      logo_url: '/logos/real-madrid.png',
      venue: 'Santiago Bernabéu',
      capacity: 81044,
      website: 'https://www.realmadrid.com',
      established_year: 1902,
      is_active: true,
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
      logo_url: '/logos/barcelona.png',
      venue: 'Camp Nou',
      capacity: 99354,
      website: 'https://www.fcbarcelona.com',
      established_year: 1899,
      is_active: true,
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
      logo_url: '/logos/manchester-united.png',
      venue: 'Old Trafford',
      capacity: 74140,
      website: 'https://www.manutd.com',
      established_year: 1878,
      is_active: true,
      created_at: '',
      updated_at: ''
    },
    {
      id: '4',
      name: 'Paris Saint-Germain FC',
      short_name: 'PSG',
      league_id: '3',
      city: 'Paris',
      country: 'France',
      logo_url: '/logos/psg.png',
      venue: 'Parc des Princes',
      capacity: 47929,
      website: 'https://www.psg.fr',
      established_year: 1970,
      is_active: true,
      created_at: '',
      updated_at: ''
    }
  ];

  const filteredClubs = mockClubs.filter(club => {
    const matchesSearch = club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         club.short_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         club.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = countryFilter === 'all' || club.country === countryFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && club.is_active) ||
                         (statusFilter === 'inactive' && !club.is_active);
    
    return matchesSearch && matchesCountry && matchesStatus;
  });

  const handleAddClub = () => {
    setEditingClub(null);
    setFormData({
      name: '',
      short_name: '',
      league_id: '',
      city: '',
      country: '',
      logo_url: '',
      venue: '',
      capacity: '',
      website: '',
      established_year: '',
      description: '',
      is_active: true
    });
    setIsModalOpen(true);
  };

  const handleEditClub = (club: Club) => {
    setEditingClub(club);
    setFormData({
      name: club.name,
      short_name: club.short_name,
      league_id: club.league_id,
      city: club.city,
      country: club.country,
      logo_url: club.logo_url || '',
      venue: club.venue || '',
      capacity: club.capacity?.toString() || '',
      website: club.website || '',
      established_year: club.established_year?.toString() || '',
      description: '',
      is_active: club.is_active
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting club data:', formData);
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
    const countries = mockClubs.map(club => club.country);
    return [...new Set(countries)].sort();
  };

  return (
    <Container>
      <Header>
        <BackLink to="/admin">
          <ArrowLeft size={20} />
          Back to Dashboard
        </BackLink>
        <Title>Club Management</Title>
        <AddButton onClick={handleAddClub}>
          <Plus size={20} />
          Add Club
        </AddButton>
      </Header>

      <FilterContainer>
        <SearchInput
          type="text"
          placeholder="Search clubs by name, short name, or city..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <FilterSelect value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}>
          <option value="all">All Countries</option>
          {getUniqueCountries().map(country => (
            <option key={country} value={country}>{country}</option>
          ))}
        </FilterSelect>
        <FilterSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </FilterSelect>
      </FilterContainer>

      <ClubGrid>
        {filteredClubs.map((club) => (
          <ClubCard key={club.id}>
            <ClubHeader>
              <ClubInfo>
                <ClubName>{club.name}</ClubName>
                <ClubShortName>{club.short_name}</ClubShortName>
                <ClubDetails>
                  <DetailItem>
                    <MapPin size={14} />
                    {club.city}, {club.country}
                  </DetailItem>
                  {club.venue && (
                    <DetailItem>
                      <Users size={14} />
                      {club.venue} ({club.capacity?.toLocaleString()} capacity)
                    </DetailItem>
                  )}
                  {club.established_year && (
                    <DetailItem>
                      <Calendar size={14} />
                      Founded {club.established_year}
                    </DetailItem>
                  )}
                  {club.website && (
                    <DetailItem>
                      <Globe size={14} />
                      <a href={club.website} target="_blank" rel="noopener noreferrer">
                        Official Website
                      </a>
                    </DetailItem>
                  )}
                  <DetailItem>
                    <StatusBadge isActive={club.is_active}>
                      {club.is_active ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </DetailItem>
                </ClubDetails>
              </ClubInfo>
              <ActionButton onClick={() => handleEditClub(club)}>
                <Edit size={16} />
              </ActionButton>
            </ClubHeader>
          </ClubCard>
        ))}
      </ClubGrid>

      <Modal isOpen={isModalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{editingClub ? 'Edit Club' : 'Add New Club'}</ModalTitle>
            <CloseButton onClick={() => setIsModalOpen(false)}>×</CloseButton>
          </ModalHeader>
          <Form onSubmit={handleSubmit}>
            <FormRow>
              <FormGroup>
                <Label>Club Name</Label>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>Short Name</Label>
                <Input
                  type="text"
                  name="short_name"
                  value={formData.short_name}
                  onChange={handleInputChange}
                  maxLength={5}
                  required
                />
              </FormGroup>
            </FormRow>
            <FormRow>
              <FormGroup>
                <Label>City</Label>
                <Input
                  type="text"
                  name="city"
                  value={formData.city}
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
            <FormGroup>
              <Label>League</Label>
              <Select
                name="league_id"
                value={formData.league_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select League</option>
                <option value="1">La Liga</option>
                <option value="2">Premier League</option>
                <option value="3">Ligue 1</option>
                <option value="4">Serie A</option>
                <option value="5">Bundesliga</option>
              </Select>
            </FormGroup>
            <FormRow>
              <FormGroup>
                <Label>Venue</Label>
                <Input
                  type="text"
                  name="venue"
                  value={formData.venue}
                  onChange={handleInputChange}
                />
              </FormGroup>
              <FormGroup>
                <Label>Capacity</Label>
                <Input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                />
              </FormGroup>
            </FormRow>
            <FormRow>
              <FormGroup>
                <Label>Website</Label>
                <Input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  placeholder="https://"
                />
              </FormGroup>
              <FormGroup>
                <Label>Established Year</Label>
                <Input
                  type="number"
                  name="established_year"
                  value={formData.established_year}
                  onChange={handleInputChange}
                  min="1800"
                  max={new Date().getFullYear()}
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
                placeholder="Brief description of the club..."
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
                Active Club
              </Label>
            </FormGroup>
            <FormActions>
              <Button type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingClub ? 'Update Club' : 'Add Club'}
              </Button>
            </FormActions>
          </Form>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default AdminClubs;