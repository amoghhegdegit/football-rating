import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Plus, Edit, Trash2, Search } from 'lucide-react';
import { Player } from '../../types';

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

const SearchContainer = styled.div`
  position: relative;
  margin-bottom: 2rem;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #3182ce;
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
`;

const PlayerGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const PlayerCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const PlayerHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const PlayerInfo = styled.div`
  flex: 1;
`;

const PlayerName = styled.h3`
  color: #1a365d;
  font-size: 1.2rem;
  margin: 0 0 0.5rem 0;
`;

const PlayerDetails = styled.div`
  color: #4a5568;
  font-size: 0.9rem;
  line-height: 1.4;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f7fafc;
  }

  &.edit {
    color: #3182ce;
    &:hover {
      background: #ebf8ff;
      border-color: #3182ce;
    }
  }

  &.delete {
    color: #e53e3e;
    &:hover {
      background: #fed7d7;
      border-color: #e53e3e;
    }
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
  max-width: 500px;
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

const AdminPlayers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    nationality: '',
    position: '',
    club_id: '',
    jersey_number: '',
    height: '',
    weight: '',
    market_value: ''
  });

  // Mock players data
  const mockPlayers: Player[] = [
    {
      id: '1',
      first_name: 'Kylian',
      last_name: 'Mbappé',
      full_name: 'Kylian Mbappé',
      date_of_birth: '1998-12-20',
      nationality: 'France',
      position: 'ST',
      club_id: '1',
      jersey_number: 7,
      height: 178,
      weight: 73,
      market_value: 180000000,
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '2',
      first_name: 'Erling',
      last_name: 'Haaland',
      full_name: 'Erling Haaland',
      date_of_birth: '2000-07-21',
      nationality: 'Norway',
      position: 'ST',
      club_id: '2',
      jersey_number: 9,
      height: 194,
      weight: 88,
      market_value: 170000000,
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ];

  const filteredPlayers = mockPlayers.filter(player =>
    `${player.first_name} ${player.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.nationality.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddPlayer = () => {
    setEditingPlayer(null);
    setFormData({
      first_name: '',
      last_name: '',
      date_of_birth: '',
      nationality: '',
      position: '',
      club_id: '',
      jersey_number: '',
      height: '',
      weight: '',
      market_value: ''
    });
    setIsModalOpen(true);
  };

  const handleEditPlayer = (player: Player) => {
    setEditingPlayer(player);
    setFormData({
      first_name: player.first_name,
      last_name: player.last_name,
      date_of_birth: player.date_of_birth,
      nationality: player.nationality,
      position: player.position,
      club_id: player.club_id || '',
      jersey_number: player.jersey_number?.toString() || '',
      height: player.height?.toString() || '',
      weight: player.weight?.toString() || '',
      market_value: player.market_value?.toString() || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically send the data to your API
    console.log('Submitting player data:', formData);
    setIsModalOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <Container>
      <Header>
        <BackLink to="/admin">
          <ArrowLeft size={20} />
          Back to Dashboard
        </BackLink>
        <Title>Player Management</Title>
        <AddButton onClick={handleAddPlayer}>
          <Plus size={20} />
          Add Player
        </AddButton>
      </Header>

      <SearchContainer>
        <SearchIcon size={20} />
        <SearchInput
          type="text"
          placeholder="Search players by name, nationality, or position..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </SearchContainer>

      <PlayerGrid>
        {filteredPlayers.map((player) => (
          <PlayerCard key={player.id}>
            <PlayerHeader>
              <PlayerInfo>
                <PlayerName>{player.first_name} {player.last_name}</PlayerName>
                <PlayerDetails>
                  <div><strong>Position:</strong> {player.position}</div>
                  <div><strong>Nationality:</strong> {player.nationality}</div>
                  <div><strong>Jersey:</strong> #{player.jersey_number}</div>
                  <div><strong>Market Value:</strong> €{player.market_value?.toLocaleString()}</div>
                </PlayerDetails>
              </PlayerInfo>
              <ActionButtons>
                <ActionButton className="edit" onClick={() => handleEditPlayer(player)}>
                  <Edit size={16} />
                </ActionButton>
                <ActionButton className="delete">
                  <Trash2 size={16} />
                </ActionButton>
              </ActionButtons>
            </PlayerHeader>
          </PlayerCard>
        ))}
      </PlayerGrid>

      <Modal isOpen={isModalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{editingPlayer ? 'Edit Player' : 'Add New Player'}</ModalTitle>
            <CloseButton onClick={() => setIsModalOpen(false)}>×</CloseButton>
          </ModalHeader>
          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>First Name</Label>
              <Input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label>Last Name</Label>
              <Input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleInputChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label>Date of Birth</Label>
              <Input
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleInputChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label>Nationality</Label>
              <Input
                type="text"
                name="nationality"
                value={formData.nationality}
                onChange={handleInputChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label>Position</Label>
              <Select
                name="position"
                value={formData.position}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Position</option>
                <option value="Goalkeeper">Goalkeeper</option>
                <option value="Defender">Defender</option>
                <option value="Midfielder">Midfielder</option>
                <option value="Forward">Forward</option>
              </Select>
            </FormGroup>
            <FormGroup>
              <Label>Jersey Number</Label>
              <Input
                type="number"
                name="jersey_number"
                value={formData.jersey_number}
                onChange={handleInputChange}
                min="1"
                max="99"
              />
            </FormGroup>
            <FormGroup>
              <Label>Height (cm)</Label>
              <Input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleInputChange}
              />
            </FormGroup>
            <FormGroup>
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleInputChange}
              />
            </FormGroup>
            <FormGroup>
              <Label>Market Value (€)</Label>
              <Input
                type="number"
                name="market_value"
                value={formData.market_value}
                onChange={handleInputChange}
              />
            </FormGroup>
            <FormActions>
              <Button type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingPlayer ? 'Update Player' : 'Add Player'}
              </Button>
            </FormActions>
          </Form>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default AdminPlayers;