import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Globe,
  Calendar,
  BarChart3,
  PieChart,
  Filter,
  Download,
  RefreshCw,
  Award,
  Target
} from 'lucide-react';

const Container = styled.div`
  max-width: 1400px;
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
  text-align: center;
  
  h1 {
    margin: 0 0 10px 0;
    color: #2c3e50;
    font-size: 32px;
  }
  
  p {
    margin: 0;
    color: #7f8c8d;
    font-size: 16px;
  }
`;

const FilterSection = styled.div`
  background: white;
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

const FilterGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
`;

const FilterGroup = styled.div`
  label {
    display: block;
    margin-bottom: 8px;
    color: #2c3e50;
    font-weight: 500;
    font-size: 14px;
  }
`;

const FilterSelect = styled.select`
  width: 100%;
  padding: 12px 15px;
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

const FilterInput = styled.input`
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  background: white;
  color: #495057;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 15px;
  justify-content: flex-end;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  background: #667eea;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #5a6fd8;
    transform: translateY(-2px);
  }
  
  &.secondary {
    background: #6c757d;
    
    &:hover {
      background: #5a6268;
    }
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
  }
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
  
  h3 {
    margin: 0;
    color: #2c3e50;
    font-size: 16px;
    font-weight: 500;
  }
  
  .icon {
    color: #667eea;
  }
`;

const StatValue = styled.div`
  font-size: 28px;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 10px;
`;

const StatChange = styled.div<{ positive?: boolean }>`
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: ${props => props.positive ? '#27ae60' : '#e74c3c'};
  
  svg {
    width: 16px;
    height: 16px;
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
  justify-content: between;
  margin-bottom: 25px;
  
  h2 {
    margin: 0;
    color: #2c3e50;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 24px;
  }
`;

const InsightCard = styled.div`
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

const InsightHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
  
  h4 {
    margin: 0;
    color: #2c3e50;
    font-size: 18px;
  }
  
  .badge {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
    text-transform: uppercase;
    
    &.high {
      background: #fee;
      color: #c33;
    }
    
    &.medium {
      background: #fff3cd;
      color: #856404;
    }
    
    &.low {
      background: #d1ecf1;
      color: #0c5460;
    }
  }
`;

const InsightContent = styled.div`
  color: #6c757d;
  line-height: 1.6;
  margin-bottom: 15px;
`;

const InsightStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 15px;
  padding-top: 15px;
  border-top: 1px solid #e9ecef;
  
  .stat {
    text-align: center;
    
    .value {
      font-size: 18px;
      font-weight: bold;
      color: #2c3e50;
      margin-bottom: 5px;
    }
    
    .label {
      font-size: 12px;
      color: #6c757d;
      text-transform: uppercase;
    }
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

interface MarketStats {
  totalTransfers: number;
  totalValue: number;
  averageValue: number;
  highestTransfer: number;
  mostActiveLeague: string;
  mostActiveClub: string;
  transferGrowth: number;
  valueGrowth: number;
}

interface MarketInsight {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  category: string;
  stats: {
    transfers: number;
    totalValue: number;
    averageAge: number;
    topLeagues: string[];
  };
}

interface Filters {
  league?: string;
  position?: string;
  ageMin?: number;
  ageMax?: number;
  valueMin?: number;
  valueMax?: number;
  season?: string;
  transferType?: string;
  window?: string;
}

const MarketInsights: React.FC = () => {
  const [marketStats, setMarketStats] = useState<MarketStats | null>(null);
  const [insights, setInsights] = useState<MarketInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<Filters>({
    season: '2023-24',
    transferType: 'all',
    window: 'all'
  });

  useEffect(() => {
    fetchMarketInsights();
  }, [filters]);

  const fetchMarketInsights = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== 'all') {
          queryParams.append(key, value.toString());
        }
      });
      
      const response = await fetch(`/api/transfers/market/insights?${queryParams}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch market insights');
      }
      
      const data = await response.json();
      setMarketStats(data.stats);
      setInsights(data.insights);
    } catch (err) {
      setError('Failed to load market insights');
      console.error('Market insights error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof Filters, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value
    }));
  };

  const resetFilters = () => {
    setFilters({
      season: '2023-24',
      transferType: 'all',
      window: 'all'
    });
  };

  const exportData = () => {
    // Implementation for exporting market insights data
    console.log('Exporting market insights data...');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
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

  return (
    <Container>
      <Header>
        <h1>Transfer Market Insights</h1>
        <p>Comprehensive analysis of transfer market trends and patterns</p>
      </Header>

      <FilterSection>
        <FilterGrid>
          <FilterGroup>
            <label>Season</label>
            <FilterSelect
              value={filters.season || ''}
              onChange={(e) => handleFilterChange('season', e.target.value)}
            >
              <option value="2023-24">2023-24</option>
              <option value="2022-23">2022-23</option>
              <option value="2021-22">2021-22</option>
              <option value="2020-21">2020-21</option>
            </FilterSelect>
          </FilterGroup>
          
          <FilterGroup>
            <label>Transfer Type</label>
            <FilterSelect
              value={filters.transferType || 'all'}
              onChange={(e) => handleFilterChange('transferType', e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="permanent">Permanent</option>
              <option value="loan">Loan</option>
              <option value="free">Free Transfer</option>
            </FilterSelect>
          </FilterGroup>
          
          <FilterGroup>
            <label>Transfer Window</label>
            <FilterSelect
              value={filters.window || 'all'}
              onChange={(e) => handleFilterChange('window', e.target.value)}
            >
              <option value="all">All Windows</option>
              <option value="summer">Summer</option>
              <option value="winter">Winter</option>
            </FilterSelect>
          </FilterGroup>
          
          <FilterGroup>
            <label>Position</label>
            <FilterSelect
              value={filters.position || ''}
              onChange={(e) => handleFilterChange('position', e.target.value)}
            >
              <option value="">All Positions</option>
              <option value="GK">Goalkeeper</option>
              <option value="DEF">Defender</option>
              <option value="MID">Midfielder</option>
              <option value="FWD">Forward</option>
            </FilterSelect>
          </FilterGroup>
          
          <FilterGroup>
            <label>Min Age</label>
            <FilterInput
              type="number"
              placeholder="Min age"
              value={filters.ageMin || ''}
              onChange={(e) => handleFilterChange('ageMin', parseInt(e.target.value))}
            />
          </FilterGroup>
          
          <FilterGroup>
            <label>Max Age</label>
            <FilterInput
              type="number"
              placeholder="Max age"
              value={filters.ageMax || ''}
              onChange={(e) => handleFilterChange('ageMax', parseInt(e.target.value))}
            />
          </FilterGroup>
        </FilterGrid>
        
        <ActionButtons>
          <ActionButton className="secondary" onClick={resetFilters}>
            <RefreshCw size={16} />
            Reset Filters
          </ActionButton>
          <ActionButton onClick={exportData}>
            <Download size={16} />
            Export Data
          </ActionButton>
        </ActionButtons>
      </FilterSection>

      {marketStats && (
        <StatsGrid>
          <StatCard>
            <StatHeader>
              <h3>Total Transfers</h3>
              <Users className="icon" size={24} />
            </StatHeader>
            <StatValue>{formatNumber(marketStats.totalTransfers)}</StatValue>
            <StatChange positive={marketStats.transferGrowth > 0}>
              {marketStats.transferGrowth > 0 ? <TrendingUp /> : <TrendingDown />}
              {Math.abs(marketStats.transferGrowth).toFixed(1)}% vs last period
            </StatChange>
          </StatCard>
          
          <StatCard>
            <StatHeader>
              <h3>Total Market Value</h3>
              <DollarSign className="icon" size={24} />
            </StatHeader>
            <StatValue>{formatCurrency(marketStats.totalValue)}</StatValue>
            <StatChange positive={marketStats.valueGrowth > 0}>
              {marketStats.valueGrowth > 0 ? <TrendingUp /> : <TrendingDown />}
              {Math.abs(marketStats.valueGrowth).toFixed(1)}% vs last period
            </StatChange>
          </StatCard>
          
          <StatCard>
            <StatHeader>
              <h3>Average Transfer Value</h3>
              <BarChart3 className="icon" size={24} />
            </StatHeader>
            <StatValue>{formatCurrency(marketStats.averageValue)}</StatValue>
          </StatCard>
          
          <StatCard>
            <StatHeader>
              <h3>Highest Transfer</h3>
              <Award className="icon" size={24} />
            </StatHeader>
            <StatValue>{formatCurrency(marketStats.highestTransfer)}</StatValue>
          </StatCard>
          
          <StatCard>
            <StatHeader>
              <h3>Most Active League</h3>
              <Globe className="icon" size={24} />
            </StatHeader>
            <StatValue style={{ fontSize: '18px' }}>{marketStats.mostActiveLeague}</StatValue>
          </StatCard>
          
          <StatCard>
            <StatHeader>
              <h3>Most Active Club</h3>
              <Target className="icon" size={24} />
            </StatHeader>
            <StatValue style={{ fontSize: '18px' }}>{marketStats.mostActiveClub}</StatValue>
          </StatCard>
        </StatsGrid>
      )}

      <Section>
        <SectionHeader>
          <h2>
            <PieChart size={24} />
            Market Insights & Trends
          </h2>
        </SectionHeader>
        
        {insights.length === 0 ? (
          <p>No insights available for the selected filters.</p>
        ) : (
          insights.map((insight) => (
            <InsightCard key={insight.id}>
              <InsightHeader>
                <h4>{insight.title}</h4>
                <span className={`badge ${insight.impact}`}>
                  {insight.impact} impact
                </span>
              </InsightHeader>
              
              <InsightContent>
                {insight.description}
              </InsightContent>
              
              <InsightStats>
                <div className="stat">
                  <div className="value">{formatNumber(insight.stats.transfers)}</div>
                  <div className="label">Transfers</div>
                </div>
                <div className="stat">
                  <div className="value">{formatCurrency(insight.stats.totalValue)}</div>
                  <div className="label">Total Value</div>
                </div>
                <div className="stat">
                  <div className="value">{insight.stats.averageAge.toFixed(1)}</div>
                  <div className="label">Avg Age</div>
                </div>
                <div className="stat">
                  <div className="value">{insight.stats.topLeagues.length}</div>
                  <div className="label">Top Leagues</div>
                </div>
              </InsightStats>
            </InsightCard>
          ))
        )}
      </Section>
    </Container>
  );
};

export default MarketInsights;