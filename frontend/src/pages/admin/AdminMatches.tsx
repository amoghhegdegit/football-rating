import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Plus, Edit, Calendar, Clock, MapPin } from 'lucide-react';
import { Match } from '../../types';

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

const MatchList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MatchCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const MatchHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const MatchInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
  flex: 1;
`;

const TeamSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 200px;
`;

const TeamName = styled.div`
  font-weight: 600;
  color: #1a365d;
`;

const Score = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: #3182ce;
  min-width: 60px;
  text-align: center;
`;

const MatchDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  color: #4a5568;
  font-size: 0.9rem;
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  
  ${props => {
    switch (props.status) {
      case 'scheduled':
        return 'background: #e6fffa; color: #00a3c4;';
      case 'live':
        return 'background: #fed7d7; color: #c53030;';
      case 'finished':
        return 'background: #f0fff4; color: #38a169;';
      default:
        return 'background: #f7fafc; color: #4a5568;';
    }
  }}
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

const AdminMatches: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [leagueFilter, setLeagueFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [formData, setFormData] = useState({
    home_club_id: '',
    away_club_id: '',
    league_id: '',
    match_date: '',
    venue: '',
    home_score: '',
    away_score: '',
    status: 'scheduled'
  });

  // Mock matches data
  const mockMatches: Match[] = [
    {
      id: '1',
      home_club_id: '1',
      away_club_id: '2',
      league_id: '1',
      match_date: '2024-01-15T15:00:00Z',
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
      match_date: '2024-01-16T20:00:00Z',
      home_score: undefined,
      away_score: undefined,
      status: 'scheduled',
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
    }
  ];

  const filteredMatches = mockMatches.filter(match => {
    if (statusFilter !== 'all' && match.status !== statusFilter) return false;
    if (leagueFilter !== 'all' && match.league_id !== leagueFilter) return false;
    return true;
  });

  const handleAddMatch = () => {
    setEditingMatch(null);
    setFormData({
      home_club_id: '',
      away_club_id: '',
      league_id: '',
      match_date: '',
      venue: '',
      home_score: '',
      away_score: '',
      status: 'scheduled'
    });
    setIsModalOpen(true);
  };

  const handleEditMatch = (match: Match) => {
    setEditingMatch(match);
    setFormData({
      home_club_id: match.home_club_id,
      away_club_id: match.away_club_id,
      league_id: match.league_id,
      match_date: match.match_date.slice(0, 16), // Format for datetime-local input
      venue: match.venue || '',
      home_score: match.home_score?.toString() || '',
      away_score: match.away_score?.toString() || '',
      status: match.status
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting match data:', formData);
    setIsModalOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Container>
      <Header>
        <BackLink to="/admin">
          <ArrowLeft size={20} />
          Back to Dashboard
        </BackLink>
        <Title>Match Management</Title>
        <AddButton onClick={handleAddMatch}>
          <Plus size={20} />
          Schedule Match
        </AddButton>
      </Header>

      <FilterContainer>
        <FilterSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="live">Live</option>
          <option value="finished">Finished</option>
        </FilterSelect>
        <FilterSelect value={leagueFilter} onChange={(e) => setLeagueFilter(e.target.value)}>
          <option value="all">All Leagues</option>
          <option value="1">La Liga</option>
          <option value="2">Premier League</option>
        </FilterSelect>
      </FilterContainer>

      <MatchList>
        {filteredMatches.map((match) => (
          <MatchCard key={match.id}>
            <MatchHeader>
              <MatchInfo>
                <TeamSection>
                  <TeamName>{match.home_club?.name}</TeamName>
                </TeamSection>
                <Score>
                  {match.home_score !== undefined ? match.home_score : '-'} : {match.away_score !== undefined ? match.away_score : '-'}
                </Score>
                <TeamSection>
                  <TeamName>{match.away_club?.name}</TeamName>
                </TeamSection>
                <MatchDetails>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={14} />
                    {formatDate(match.match_date)}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={14} />
                    {formatTime(match.match_date)}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={14} />
                    {match.venue}
                  </div>
                </MatchDetails>
              </MatchInfo>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <StatusBadge status={match.status}>
                  {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                </StatusBadge>
                <ActionButton onClick={() => handleEditMatch(match)}>
                  <Edit size={16} />
                </ActionButton>
              </div>
            </MatchHeader>
          </MatchCard>
        ))}
      </MatchList>

      <Modal isOpen={isModalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{editingMatch ? 'Edit Match' : 'Schedule New Match'}</ModalTitle>
            <CloseButton onClick={() => setIsModalOpen(false)}>×</CloseButton>
          </ModalHeader>
          <Form onSubmit={handleSubmit}>
            <FormRow>
              <FormGroup>
                <Label>Home Club</Label>
                <Select
                  name="home_club_id"
                  value={formData.home_club_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Home Club</option>
                  <option value="1">Real Madrid CF</option>
                  <option value="2">FC Barcelona</option>
                  <option value="3">Manchester United FC</option>
                  <option value="4">Liverpool FC</option>
                </Select>
              </FormGroup>
              <FormGroup>
                <Label>Away Club</Label>
                <Select
                  name="away_club_id"
                  value={formData.away_club_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Away Club</option>
                  <option value="1">Real Madrid CF</option>
                  <option value="2">FC Barcelona</option>
                  <option value="3">Manchester United FC</option>
                  <option value="4">Liverpool FC</option>
                </Select>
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
              </Select>
            </FormGroup>
            <FormRow>
              <FormGroup>
                <Label>Match Date & Time</Label>
                <Input
                  type="datetime-local"
                  name="match_date"
                  value={formData.match_date}
                  onChange={handleInputChange}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>Status</Label>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="live">Live</option>
                  <option value="finished">Finished</option>
                </Select>
              </FormGroup>
            </FormRow>
            <FormGroup>
              <Label>Venue</Label>
              <Input
                type="text"
                name="venue"
                value={formData.venue}
                onChange={handleInputChange}
                placeholder="Stadium name"
              />
            </FormGroup>
            {formData.status !== 'scheduled' && (
              <FormRow>
                <FormGroup>
                  <Label>Home Score</Label>
                  <Input
                    type="number"
                    name="home_score"
                    value={formData.home_score}
                    onChange={handleInputChange}
                    min="0"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Away Score</Label>
                  <Input
                    type="number"
                    name="away_score"
                    value={formData.away_score}
                    onChange={handleInputChange}
                    min="0"
                  />
                </FormGroup>
              </FormRow>
            )}
            <FormActions>
              <Button type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingMatch ? 'Update Match' : 'Schedule Match'}
              </Button>
            </FormActions>
          </Form>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default AdminMatches;