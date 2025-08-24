import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Plus, Edit, ArrowRightLeft, Calendar, Euro } from 'lucide-react';
import { Transfer } from '../../types';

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

const TransferList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const TransferCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const TransferHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const TransferInfo = styled.div`
  flex: 1;
`;

const PlayerName = styled.h3`
  color: #1a365d;
  font-size: 1.2rem;
  margin: 0 0 0.5rem 0;
`;

const TransferDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #4a5568;
  font-size: 0.9rem;
`;

const ClubTransfer = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 0.5rem 0;
`;

const ClubName = styled.span`
  font-weight: 600;
  color: #1a365d;
`;

const TransferIcon = styled(ArrowRightLeft)`
  color: #3182ce;
`;

const TransferType = styled.span<{ type: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  
  ${props => {
    switch (props.type) {
      case 'permanent':
        return 'background: #f0fff4; color: #38a169;';
      case 'loan':
        return 'background: #fffaf0; color: #d69e2e;';
      case 'free':
        return 'background: #ebf8ff; color: #3182ce;';
      default:
        return 'background: #f7fafc; color: #4a5568;';
    }
  }}
`;

const FeeAmount = styled.span`
  font-weight: 600;
  color: #38a169;
  font-size: 1.1rem;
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

const AdminTransfers: React.FC = () => {
  const [typeFilter, setTypeFilter] = useState('all');
  const [seasonFilter, setSeasonFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<Transfer | null>(null);
  const [formData, setFormData] = useState({
    player_id: '',
    from_club_id: '',
    to_club_id: '',
    transfer_date: '',
    fee: '',
    currency: 'EUR',
    transfer_type: 'permanent',
    season: '',
    transfer_window: 'summer',
    status: 'completed',
    loan_end_date: ''
  });

  // Mock transfers data
  const mockTransfers: Transfer[] = [
    {
      id: '1',
      player_id: '1',
      from_club_id: '1',
      to_club_id: '2',
      transfer_date: '2024-01-10',
      fee: 75000000,
      currency: 'EUR',
      transfer_type: 'permanent',
      season: '2023-24',
      transfer_window: 'winter',
      status: 'completed',
      player: {
        id: '1',
        first_name: 'Kylian',
        last_name: 'Mbappé',
        full_name: 'Kylian Mbappé',
        date_of_birth: '1998-12-20',
        nationality: 'France',
        position: 'ST',
        club_id: '2',
        jersey_number: 7,
        height: 178,
        weight: 73,
        market_value: 180000000,
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      from_club: {
        id: '1',
        name: 'Paris Saint-Germain',
        short_name: 'PSG',
        league_id: '3',
        city: 'Paris',
        country: 'France',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      to_club: {
        id: '2',
        name: 'Real Madrid CF',
        short_name: 'RMA',
        league_id: '1',
        city: 'Madrid',
        country: 'Spain',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    },
    {
      id: '2',
      player_id: '2',
      from_club_id: '3',
      to_club_id: '4',
      transfer_date: '2024-01-08',
      fee: undefined,
      currency: 'EUR',
      transfer_type: 'loan',
      season: '2023-24',
      transfer_window: 'winter',
      status: 'completed',
      loan_end_date: '2024-06-30',
      player: {
        id: '2',
        first_name: 'João',
        last_name: 'Félix',
        full_name: 'João Félix',
        date_of_birth: '1999-11-10',
        nationality: 'Portugal',
        position: 'ST',
        club_id: '4',
        jersey_number: 11,
        height: 181,
        weight: 70,
        market_value: 60000000,
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      from_club: {
        id: '3',
        name: 'Atlético Madrid',
        short_name: 'ATM',
        league_id: '1',
        city: 'Madrid',
        country: 'Spain',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      to_club: {
        id: '4',
        name: 'Chelsea FC',
        short_name: 'CHE',
        league_id: '2',
        city: 'London',
        country: 'England',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    }
  ];

  const filteredTransfers = mockTransfers.filter(transfer => {
    if (typeFilter !== 'all' && transfer.transfer_type !== typeFilter) return false;
    if (seasonFilter !== 'all' && transfer.season !== seasonFilter) return false;
    return true;
  });

  const handleAddTransfer = () => {
    setEditingTransfer(null);
    setFormData({
      player_id: '',
      from_club_id: '',
      to_club_id: '',
      transfer_date: '',
      fee: '',
      currency: 'EUR',
      transfer_type: 'permanent',
      season: '',
      transfer_window: 'summer',
      status: 'completed',
      loan_end_date: ''
    });
    setIsModalOpen(true);
  };

  const handleEditTransfer = (transfer: Transfer) => {
    setEditingTransfer(transfer);
    setFormData({
      player_id: transfer.player_id,
      from_club_id: transfer.from_club_id || '',
      to_club_id: transfer.to_club_id,
      transfer_date: transfer.transfer_date,
      fee: transfer.fee?.toString() || '',
      currency: transfer.currency || 'EUR',
      transfer_type: transfer.transfer_type,
      season: transfer.season,
      transfer_window: transfer.transfer_window,
      status: transfer.status,
      loan_end_date: transfer.loan_end_date || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting transfer data:', formData);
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
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatFee = (fee: number | undefined, currency: string) => {
    if (!fee) return 'Free Transfer';
    return `${currency} ${fee.toLocaleString()}`;
  };

  return (
    <Container>
      <Header>
        <BackLink to="/admin">
          <ArrowLeft size={20} />
          Back to Dashboard
        </BackLink>
        <Title>Transfer Management</Title>
        <AddButton onClick={handleAddTransfer}>
          <Plus size={20} />
          Record Transfer
        </AddButton>
      </Header>

      <FilterContainer>
        <FilterSelect value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">All Transfer Types</option>
          <option value="permanent">Permanent</option>
          <option value="loan">Loan</option>
          <option value="free">Free Transfer</option>
        </FilterSelect>
        <FilterSelect value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)}>
          <option value="all">All Seasons</option>
          <option value="2023-24">2023-24</option>
          <option value="2022-23">2022-23</option>
        </FilterSelect>
      </FilterContainer>

      <TransferList>
        {filteredTransfers.map((transfer) => (
          <TransferCard key={transfer.id}>
            <TransferHeader>
              <TransferInfo>
                <PlayerName>
                  {transfer.player?.first_name} {transfer.player?.last_name}
                </PlayerName>
                <ClubTransfer>
                  <ClubName>{transfer.from_club?.name}</ClubName>
                  <TransferIcon size={16} />
                  <ClubName>{transfer.to_club?.name}</ClubName>
                </ClubTransfer>
                <TransferDetails>
                  <DetailItem>
                    <Calendar size={14} />
                    {formatDate(transfer.transfer_date)}
                  </DetailItem>
                  <DetailItem>
                    <Euro size={14} />
                    <FeeAmount>{formatFee(transfer.fee, transfer.currency || 'EUR')}</FeeAmount>
                  </DetailItem>
                  <DetailItem>
                    <TransferType type={transfer.transfer_type}>
                      {transfer.transfer_type.charAt(0).toUpperCase() + transfer.transfer_type.slice(1)}
                    </TransferType>
                  </DetailItem>
                  <DetailItem>
                    Season: {transfer.season} ({transfer.transfer_window})
                  </DetailItem>
                  {transfer.loan_end_date && (
                    <DetailItem>
                      Loan until: {formatDate(transfer.loan_end_date)}
                    </DetailItem>
                  )}
                </TransferDetails>
              </TransferInfo>
              <ActionButton onClick={() => handleEditTransfer(transfer)}>
                <Edit size={16} />
              </ActionButton>
            </TransferHeader>
          </TransferCard>
        ))}
      </TransferList>

      <Modal isOpen={isModalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{editingTransfer ? 'Edit Transfer' : 'Record New Transfer'}</ModalTitle>
            <CloseButton onClick={() => setIsModalOpen(false)}>×</CloseButton>
          </ModalHeader>
          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>Player</Label>
              <Select
                name="player_id"
                value={formData.player_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Player</option>
                <option value="1">Kylian Mbappé</option>
                <option value="2">João Félix</option>
                <option value="3">Erling Haaland</option>
              </Select>
            </FormGroup>
            <FormRow>
              <FormGroup>
                <Label>From Club</Label>
                <Select
                  name="from_club_id"
                  value={formData.from_club_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select From Club</option>
                  <option value="1">Paris Saint-Germain</option>
                  <option value="2">Real Madrid CF</option>
                  <option value="3">Atlético Madrid</option>
                  <option value="4">Chelsea FC</option>
                </Select>
              </FormGroup>
              <FormGroup>
                <Label>To Club</Label>
                <Select
                  name="to_club_id"
                  value={formData.to_club_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select To Club</option>
                  <option value="1">Paris Saint-Germain</option>
                  <option value="2">Real Madrid CF</option>
                  <option value="3">Atlético Madrid</option>
                  <option value="4">Chelsea FC</option>
                </Select>
              </FormGroup>
            </FormRow>
            <FormRow>
              <FormGroup>
                <Label>Transfer Date</Label>
                <Input
                  type="date"
                  name="transfer_date"
                  value={formData.transfer_date}
                  onChange={handleInputChange}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>Transfer Type</Label>
                <Select
                  name="transfer_type"
                  value={formData.transfer_type}
                  onChange={handleInputChange}
                >
                  <option value="permanent">Permanent</option>
                  <option value="loan">Loan</option>
                  <option value="free">Free Transfer</option>
                </Select>
              </FormGroup>
            </FormRow>
            <FormRow>
              <FormGroup>
                <Label>Transfer Fee</Label>
                <Input
                  type="number"
                  name="fee"
                  value={formData.fee}
                  onChange={handleInputChange}
                  placeholder="Leave empty for free transfer"
                />
              </FormGroup>
              <FormGroup>
                <Label>Currency</Label>
                <Select
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                >
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                </Select>
              </FormGroup>
            </FormRow>
            <FormRow>
              <FormGroup>
                <Label>Season</Label>
                <Input
                  type="text"
                  name="season"
                  value={formData.season}
                  onChange={handleInputChange}
                  placeholder="e.g., 2023-24"
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>Transfer Window</Label>
                <Select
                  name="transfer_window"
                  value={formData.transfer_window}
                  onChange={handleInputChange}
                >
                  <option value="summer">Summer</option>
                  <option value="winter">Winter</option>
                </Select>
              </FormGroup>
            </FormRow>
            {formData.transfer_type === 'loan' && (
              <FormGroup>
                <Label>Loan End Date</Label>
                <Input
                  type="date"
                  name="loan_end_date"
                  value={formData.loan_end_date}
                  onChange={handleInputChange}
                />
              </FormGroup>
            )}
            <FormActions>
              <Button type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingTransfer ? 'Update Transfer' : 'Record Transfer'}
              </Button>
            </FormActions>
          </Form>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default AdminTransfers;