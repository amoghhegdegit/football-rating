import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  DollarSign,
  ArrowRight,
  BarChart3,
  Info,
  Filter,
  Download
} from 'lucide-react';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
`;

const Header = styled.div`
  background: white;
  border-radius: 15px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

const PlayerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
`;

const PlayerAvatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  font-weight: bold;
`;

const PlayerDetails = styled.div`
  h1 {
    margin: 0 0 5px 0;
    color: #2c3e50;
    font-size: 28px;
  }
  
  p {
    margin: 0;
    color: #7f8c8d;
    font-size: 16px;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 20px;
`;

const StatCard = styled.div`
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  
  h3 {
    margin: 0 0 10px 0;
    color: #2c3e50;
    font-size: 24px;
  }
  
  p {
    margin: 0;
    color: #7f8c8d;
    font-size: 14px;
  }
`;

const Section = styled.div`
  background: white;
  border-radius: 15px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 25px;
  
  h2 {
    margin: 0;
    color: #2c3e50;
    display: flex;
    align-items: center;
    gap: 10px;
  }
`;

const FilterBar = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 25px;
  flex-wrap: wrap;
`;

const FilterSelect = styled.select`
  padding: 10px 15px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  background: white;
  color: #495057;
  font-size: 14px;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const TransferCard = styled.div`
  border: 1px solid #e9ecef;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 15px;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;

const TransferHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
`;

const TransferRoute = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  flex: 1;
`;

const ClubInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  
  img {
    width: 30px;
    height: 30px;
    border-radius: 50%;
  }
  
  span {
    font-weight: 500;
    color: #2c3e50;
  }
`;

const TransferFee = styled.div`
  text-align: right;
  
  .fee {
    font-size: 18px;
    font-weight: bold;
    color: #27ae60;
  }
  
  .type {
    font-size: 12px;
    color: #7f8c8d;
    text-transform: uppercase;
  }
`;

const TransferDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
  padding-top: 15px;
  border-top: 1px solid #e9ecef;
  
  .detail {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: #6c757d;
    
    svg {
      width: 16px;
      height: 16px;
    }
  }
`;

const MarketValueChart = styled.div`
  background: #f8f9fa;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 20px;
`;

const ValueTrend = styled.div<{ trend: string }>`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  
  .trend-icon {
    color: ${props => 
      props.trend === 'increasing' ? '#27ae60' :
      props.trend === 'decreasing' ? '#e74c3c' : '#95a5a6'
    };
  }
  
  .trend-text {
    font-size: 18px;
    font-weight: 600;
    color: #2c3e50;
  }
  
  .trend-change {
    font-size: 14px;
    color: ${props => 
      props.trend === 'increasing' ? '#27ae60' :
      props.trend === 'decreasing' ? '#e74c3c' : '#95a5a6'
    };
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  
  .spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #667eea;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
  padding: 15px;
  color: #c33;
  text-align: center;
`;

interface Player {
  id: number;
  name: string;
  position: string;
  nationality: string;
  birth_date: string;
  photo_url?: string;
}

interface Club {
  id: number;
  name: string;
  short_name: string;
  logo_url?: string;
  country: string;
}

interface Transfer {
  id: number;
  transfer_date: string;
  transfer_type: string;
  fee?: number;
  fee_currency: string;
  season: string;
  window: string;
  status: string;
  fromClub?: Club;
  toClub: Club;
  loan_end_date?: string;
  contract_length?: number;
}

interface MarketValue {
  id: number;
  market_value: number;
  currency: string;
  valuation_date: string;
  source: string;
  confidence_score?: number;
  age_at_valuation?: number;
}

interface CareerStats {
  totalTransfers: number;
  totalFees: number;
  permanentTransfers: number;
  loanTransfers: number;
  freeTransfers: number;
  highestFee: number;
  currentMarketValue?: number;
}

interface MarketValueStats {
  currentValue?: number;
  highestValue?: number;
  lowestValue?: number;
  trend?: string;
  changePercent?: number;
  changeAmount?: number;
  dataPoints: number;
}

const TransferHistory: React.FC = () => {
  const { playerId } = useParams<{ playerId: string }>();
  const navigate = useNavigate();
  const [player, setPlayer] = useState<Player | null>(null);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [marketValues, setMarketValues] = useState<MarketValue[]>([]);
  const [careerStats, setCareerStats] = useState<CareerStats | null>(null);
  const [marketStats, setMarketStats] = useState<MarketValueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [includeValues, setIncludeValues] = useState(true);
  const [valuePeriod, setValuePeriod] = useState('2y');
  const [transferLimit, setTransferLimit] = useState(20);

  useEffect(() => {
    if (playerId) {
      fetchTransferHistory();
      fetchMarketValues();
    }
  }, [playerId, includeValues, transferLimit, valuePeriod]);

  const fetchTransferHistory = async () => {
    try {
      const response = await fetch(
        `/api/transfers/player/${playerId}/history?include_values=${includeValues}&limit=${transferLimit}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch transfer history');
      }
      
      const data = await response.json();
      setPlayer(data.player);
      setTransfers(data.transfers);
      setCareerStats(data.careerStats);
      
      if (data.marketValues) {
        setMarketValues(data.marketValues);
      }
    } catch (err) {
      setError('Failed to load transfer history');
      console.error('Transfer history error:', err);
    }
  };

  const fetchMarketValues = async () => {
    try {
      const response = await fetch(
        `/api/transfers/player/${playerId}/market-value?period=${valuePeriod}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch market values');
      }
      
      const data = await response.json();
      setMarketValues(data.marketValues);
      setMarketStats(data.stats);
    } catch (err) {
      console.error('Market value error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'EUR') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPlayerInitials = () => {
    if (!player) return 'P';
    return player.name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="trend-icon" />;
      case 'decreasing':
        return <TrendingDown className="trend-icon" />;
      default:
        return <Minus className="trend-icon" />;
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>
          <div className="spinner" />
        </LoadingSpinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <ErrorMessage>{error}</ErrorMessage>
      </Container>
    );
  }

  if (!player) {
    return (
      <Container>
        <ErrorMessage>Player not found</ErrorMessage>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <PlayerInfo>
          <PlayerAvatar>
            {player.photo_url ? (
              <img src={player.photo_url} alt={player.name} />
            ) : (
              getPlayerInitials()
            )}
          </PlayerAvatar>
          <PlayerDetails>
            <h1>{player.name}</h1>
            <p>{player.position} • {player.nationality}</p>
          </PlayerDetails>
        </PlayerInfo>
        
        {careerStats && (
          <StatsGrid>
            <StatCard>
              <h3>{careerStats.totalTransfers}</h3>
              <p>Total Transfers</p>
            </StatCard>
            <StatCard>
              <h3>{formatCurrency(careerStats.totalFees)}</h3>
              <p>Total Transfer Fees</p>
            </StatCard>
            <StatCard>
              <h3>{formatCurrency(careerStats.highestFee)}</h3>
              <p>Highest Transfer Fee</p>
            </StatCard>
            {careerStats.currentMarketValue && (
              <StatCard>
                <h3>{formatCurrency(careerStats.currentMarketValue)}</h3>
                <p>Current Market Value</p>
              </StatCard>
            )}
          </StatsGrid>
        )}
      </Header>

      {marketStats && marketValues.length > 0 && (
        <Section>
          <SectionHeader>
            <h2>
              <BarChart3 size={24} />
              Market Value Trends
            </h2>
          </SectionHeader>
          
          <FilterBar>
            <FilterSelect
              value={valuePeriod}
              onChange={(e) => setValuePeriod(e.target.value)}
            >
              <option value="1y">Last Year</option>
              <option value="2y">Last 2 Years</option>
              <option value="5y">Last 5 Years</option>
              <option value="all">All Time</option>
            </FilterSelect>
          </FilterBar>
          
          <MarketValueChart>
            <ValueTrend trend={marketStats.trend || 'stable'}>
              {getTrendIcon(marketStats.trend)}
              <span className="trend-text">
                {marketStats.currentValue ? formatCurrency(marketStats.currentValue) : 'No current value'}
              </span>
              {marketStats.changePercent && (
                <span className="trend-change">
                  ({marketStats.changePercent > 0 ? '+' : ''}{marketStats.changePercent.toFixed(1)}%)
                </span>
              )}
            </ValueTrend>
            
            <StatsGrid>
              <StatCard>
                <h3>{marketStats.highestValue ? formatCurrency(marketStats.highestValue) : 'N/A'}</h3>
                <p>Highest Value</p>
              </StatCard>
              <StatCard>
                <h3>{marketStats.lowestValue ? formatCurrency(marketStats.lowestValue) : 'N/A'}</h3>
                <p>Lowest Value</p>
              </StatCard>
              <StatCard>
                <h3>{marketStats.dataPoints}</h3>
                <p>Data Points</p>
              </StatCard>
            </StatsGrid>
          </MarketValueChart>
        </Section>
      )}

      <Section>
        <SectionHeader>
          <h2>
            <ArrowRight size={24} />
            Transfer History
          </h2>
        </SectionHeader>
        
        <FilterBar>
          <FilterSelect
            value={transferLimit}
            onChange={(e) => setTransferLimit(Number(e.target.value))}
          >
            <option value={10}>Last 10 transfers</option>
            <option value={20}>Last 20 transfers</option>
            <option value={50}>Last 50 transfers</option>
          </FilterSelect>
        </FilterBar>
        
        {transfers.length === 0 ? (
          <p>No transfer history available for this player.</p>
        ) : (
          transfers.map((transfer) => (
            <TransferCard key={transfer.id}>
              <TransferHeader>
                <TransferRoute>
                  {transfer.fromClub ? (
                    <ClubInfo>
                      {transfer.fromClub.logo_url && (
                        <img src={transfer.fromClub.logo_url} alt={transfer.fromClub.name} />
                      )}
                      <span>{transfer.fromClub.name}</span>
                    </ClubInfo>
                  ) : (
                    <ClubInfo>
                      <span>Free Agent</span>
                    </ClubInfo>
                  )}
                  
                  <ArrowRight size={20} color="#7f8c8d" />
                  
                  <ClubInfo>
                    {transfer.toClub.logo_url && (
                      <img src={transfer.toClub.logo_url} alt={transfer.toClub.name} />
                    )}
                    <span>{transfer.toClub.name}</span>
                  </ClubInfo>
                </TransferRoute>
                
                <TransferFee>
                  <div className="fee">
                    {transfer.fee ? formatCurrency(transfer.fee, transfer.fee_currency) : 'Free'}
                  </div>
                  <div className="type">{transfer.transfer_type}</div>
                </TransferFee>
              </TransferHeader>
              
              <TransferDetails>
                <div className="detail">
                  <Calendar size={16} />
                  {formatDate(transfer.transfer_date)}
                </div>
                <div className="detail">
                  <Info size={16} />
                  {transfer.season} • {transfer.window}
                </div>
                {transfer.loan_end_date && (
                  <div className="detail">
                    <Calendar size={16} />
                    Loan until {formatDate(transfer.loan_end_date)}
                  </div>
                )}
                {transfer.contract_length && (
                  <div className="detail">
                    <Info size={16} />
                    {transfer.contract_length} year contract
                  </div>
                )}
              </TransferDetails>
            </TransferCard>
          ))
        )}
      </Section>
    </Container>
  );
};

export default TransferHistory;