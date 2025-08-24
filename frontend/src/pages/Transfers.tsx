import React, { useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Transfer, Player, Club } from '../types';
import { ArrowRight, Calendar, DollarSign, TrendingUp, Filter, Search, User, Building } from 'lucide-react';

const TransfersContainer = styled.div`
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
  grid-template-columns: 1fr auto auto auto;
  gap: 1rem;
  align-items: end;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
    gap: 1rem;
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
  min-width: 150px;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  color: #666;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const TransfersGrid = styled.div`
  display: grid;
  gap: 1rem;
`;

const TransferCard = styled.div`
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

const TransferHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f0f0f0;
`;

const TransferDate = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
  font-size: 0.9rem;
`;

const TransferType = styled.span<{ type: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  
  ${props => {
    switch (props.type) {
      case 'permanent':
        return 'background: #d4edda; color: #155724;';
      case 'loan':
        return 'background: #d1ecf1; color: #0c5460;';
      case 'free':
        return 'background: #f8d7da; color: #721c24;';
      default:
        return 'background: #e2e3e5; color: #383d41;';
    }
  }}
`;

const TransferContent = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 1.5rem;
  align-items: center;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
    text-align: center;
  }
`;

const PlayerSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  
  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const PlayerAvatar = styled.div`
  width: 60px;
  height: 60px;
  background: #667eea;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  flex-shrink: 0;
`;

const PlayerInfo = styled.div`
  flex: 1;
`;

const PlayerName = styled(Link)`
  font-weight: 600;
  color: #333;
  text-decoration: none;
  font-size: 1.1rem;
  display: block;
  margin-bottom: 0.25rem;
  
  &:hover {
    color: #667eea;
    text-decoration: none;
  }
`;

const PlayerDetails = styled.div`
  color: #666;
  font-size: 0.9rem;
`;

const TransferArrow = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  
  @media (max-width: 768px) {
    flex-direction: row;
    justify-content: center;
  }
`;

const ArrowIcon = styled(ArrowRight)`
  color: #667eea;
  
  @media (max-width: 768px) {
    transform: rotate(90deg);
  }
`;

const TransferFee = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #28a745;
  font-weight: 600;
  font-size: 0.9rem;
`;

const ClubSection = styled.div<{ align?: 'right' }>`
  display: flex;
  align-items: center;
  gap: 1rem;
  ${props => props.align === 'right' ? 'flex-direction: row-reverse; text-align: right;' : ''}
  
  @media (max-width: 768px) {
    justify-content: center;
    flex-direction: row;
    text-align: center;
  }
`;

const ClubLogo = styled.div`
  width: 48px;
  height: 48px;
  background: #764ba2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  flex-shrink: 0;
`;

const ClubInfo = styled.div`
  flex: 1;
`;

const ClubName = styled(Link)`
  font-weight: 600;
  color: #333;
  text-decoration: none;
  font-size: 1rem;
  display: block;
  margin-bottom: 0.25rem;
  
  &:hover {
    color: #667eea;
    text-decoration: none;
  }
`;

const ClubLeague = styled.div`
  color: #666;
  font-size: 0.9rem;
`;

const NoTransfers = styled.div`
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

const Transfers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [seasonFilter, setSeasonFilter] = useState('2023-24');
  const [sortBy, setSortBy] = useState('date');

  // Mock data for demonstration
  const mockTransfers: Transfer[] = [
    {
      id: '1',
      player_id: '1',
      from_club_id: '1',
      to_club_id: '2',
      transfer_date: '2024-01-15',
      fee: 100000000,
      currency: 'EUR',
      transfer_type: 'permanent',
      season: '2023-24',
      transfer_window: 'winter',
      status: 'completed',
        player: {
        id: '1',
        first_name: 'Kylian',
        last_name: 'Mbappé',
        full_name: 'Kylian Mbappé Lottin',
        date_of_birth: '1998-12-20',
        nationality: 'France',
        position: 'LW',
        jersey_number: 7,
        height: 178,
        weight: 73,
        preferred_foot: 'Right',
        is_active: true,
        age: 25,
        created_at: '',
        updated_at: ''
      },
      from_club: {
        id: '1',
        name: 'Paris Saint-Germain FC',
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
      transfer_date: '2024-01-10',
      fee: 75000000,
      currency: 'EUR',
      transfer_type: 'permanent',
      season: '2023-24',
      transfer_window: 'winter',
      status: 'completed',
        player: {
        id: '2',
        first_name: 'Erling',
        last_name: 'Haaland',
        full_name: 'Erling Braut Haaland',
        date_of_birth: '2000-07-21',
        nationality: 'Norway',
        position: 'ST',
        jersey_number: 9,
        height: 194,
        weight: 88,
        preferred_foot: 'Left',
        is_active: true,
        age: 23,
        created_at: '',
        updated_at: ''
      },
      from_club: {
        id: '3',
        name: 'Borussia Dortmund',
        short_name: 'BVB',
        league_id: '4',
        city: 'Dortmund',
        country: 'Germany',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      to_club: {
        id: '4',
        name: 'Manchester City FC',
        short_name: 'MCI',
        league_id: '2',
        city: 'Manchester',
        country: 'England',
        is_active: true,
        created_at: '',
        updated_at: ''
      },
      created_at: '',
      updated_at: ''
    },
    {
      id: '3',
      player_id: '3',
      from_club_id: '5',
      to_club_id: '6',
      transfer_date: '2024-01-08',
      fee: undefined,
      currency: 'EUR',
      transfer_type: 'loan',
      season: '2023-24',
      transfer_window: 'winter',
      status: 'completed',
      loan_end_date: '2024-06-30',
        player: {
        id: '3',
        first_name: 'João',
        last_name: 'Félix',
        full_name: 'João Félix Sequeira',
        date_of_birth: '1999-11-10',
        nationality: 'Portugal',
        position: 'CAM',
        jersey_number: 11,
        height: 181,
        weight: 70,
        preferred_foot: 'Right',
        is_active: true,
        age: 24,
        created_at: '',
        updated_at: ''
      },
      from_club: {
        id: '5',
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
        id: '6',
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
    const matchesSearch = searchTerm === '' || 
      transfer.player?.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.from_club?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.to_club?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' || transfer.transfer_type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const formatTransferFee = (fee: number | null) => {
    if (!fee) return 'Undisclosed';
    if (fee >= 1000000) {
      return `€${(fee / 1000000).toFixed(1)}M`;
    }
    if (fee >= 1000) {
      return `€${(fee / 1000).toFixed(0)}K`;
    }
    return `€${fee}`;
  };

  const formatTransferDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTransferTypeDisplay = (type: string) => {
    switch (type) {
      case 'permanent':
        return 'Permanent';
      case 'loan':
        return 'Loan';
      case 'free':
        return 'Free Transfer';
      default:
        return type;
    }
  };

  // Calculate stats
  const totalTransfers = mockTransfers.length;
  const totalValue = mockTransfers.reduce((sum, transfer) => {
    return sum + (transfer.fee || 0);
  }, 0);
  const permanentTransfers = mockTransfers.filter(t => t.transfer_type === 'permanent').length;
  const loanTransfers = mockTransfers.filter(t => t.transfer_type === 'loan').length;

  return (
    <TransfersContainer>
      <Header>
        <Title>Transfer Market</Title>
        <Subtitle>Latest transfers, deals, and market movements</Subtitle>
      </Header>

      <StatsContainer>
        <StatCard>
          <StatValue>{totalTransfers}</StatValue>
          <StatLabel>Total Transfers</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>€{(totalValue / 1000000).toFixed(0)}M</StatValue>
          <StatLabel>Total Value</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{permanentTransfers}</StatValue>
          <StatLabel>Permanent</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue>{loanTransfers}</StatValue>
          <StatLabel>Loans</StatLabel>
        </StatCard>
      </StatsContainer>

      <FiltersContainer>
        <FiltersGrid>
          <SearchContainer>
            <SearchIcon size={20} />
            <SearchInput
              type="text"
              placeholder="Search players or clubs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
          <FilterSelect
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="permanent">Permanent</option>
            <option value="loan">Loan</option>
            <option value="free">Free Transfer</option>
          </FilterSelect>
          <FilterSelect
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value)}
          >
            <option value="2023-24">2023-24 Season</option>
            <option value="2022-23">2022-23 Season</option>
            <option value="2021-22">2021-22 Season</option>
          </FilterSelect>
          <FilterSelect
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Latest First</option>
            <option value="fee">Highest Fee</option>
            <option value="player">Player Name</option>
          </FilterSelect>
        </FiltersGrid>
      </FiltersContainer>

      {filteredTransfers.length === 0 ? (
        <NoTransfers>
          No transfers found for the selected criteria.
        </NoTransfers>
      ) : (
        <TransfersGrid>
          {filteredTransfers.map((transfer) => (
            <TransferCard key={transfer.id}>
              <TransferHeader>
                <TransferDate>
                  <Calendar size={16} />
                  {formatTransferDate(transfer.transfer_date)}
                </TransferDate>
                <TransferType type={transfer.transfer_type}>
                  {getTransferTypeDisplay(transfer.transfer_type)}
                </TransferType>
              </TransferHeader>

              <TransferContent>
                <PlayerSection>
                  <PlayerAvatar>
                    <User size={24} />
                  </PlayerAvatar>
                  <PlayerInfo>
                    <PlayerName to={`/players/${transfer.player?.id}`}>
                      {transfer.player?.full_name}
                    </PlayerName>
                    <PlayerDetails>
                      {transfer.player?.position} • {transfer.player?.nationality} • {transfer.player?.age} years
                    </PlayerDetails>
                  </PlayerInfo>
                </PlayerSection>

                <TransferArrow>
                  <ArrowIcon size={24} />
                  {transfer.fee && (
                    <TransferFee>
                      <DollarSign size={16} />
                      {formatTransferFee(transfer.fee)}
                    </TransferFee>
                  )}
                  {transfer.transfer_type === 'loan' && (
                    <TransferFee>
                      Loan Deal
                    </TransferFee>
                  )}
                </TransferArrow>

                <div>
                  <ClubSection>
                    <ClubLogo>
                      {transfer.from_club?.short_name?.substring(0, 3) || 'FC'}
                    </ClubLogo>
                    <ClubInfo>
                      <ClubName to={`/clubs/${transfer.from_club?.id}`}>
                        {transfer.from_club?.name}
                      </ClubName>
                      <ClubLeague>{transfer.from_club?.country}</ClubLeague>
                    </ClubInfo>
                  </ClubSection>
                  
                  <div style={{ margin: '1rem 0', textAlign: 'center', color: '#666', fontSize: '0.9rem' }}>to</div>
                  
                  <ClubSection>
                    <ClubLogo>
                      {transfer.to_club?.short_name?.substring(0, 3) || 'FC'}
                    </ClubLogo>
                    <ClubInfo>
                      <ClubName to={`/clubs/${transfer.to_club?.id}`}>
                        {transfer.to_club?.name}
                      </ClubName>
                      <ClubLeague>{transfer.to_club?.country}</ClubLeague>
                    </ClubInfo>
                  </ClubSection>
                </div>
              </TransferContent>
            </TransferCard>
          ))}
        </TransfersGrid>
      )}
    </TransfersContainer>
  );
};

export default Transfers;