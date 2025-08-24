import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Plus, Users, Building, Calendar, ArrowRightLeft, Trophy } from 'lucide-react';

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const Header = styled.div`
  margin-bottom: 3rem;
  text-align: center;
`;

const Title = styled.h1`
  color: #1a365d;
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: #4a5568;
  font-size: 1.1rem;
`;

const GridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
`;

const DashboardCard = styled(Link)`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-decoration: none;
  transition: all 0.3s ease;
  border: 2px solid transparent;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    border-color: #3182ce;
  }
`;

const CardIcon = styled.div`
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
  color: white;
`;

const CardTitle = styled.h3`
  color: #1a365d;
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
`;

const CardDescription = styled.p`
  color: #4a5568;
  line-height: 1.6;
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: #3182ce;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  color: #4a5568;
  font-size: 0.9rem;
`;

const AdminDashboard: React.FC = () => {
  const dashboardItems = [
    {
      title: 'Manage Players',
      description: 'Add, edit, and manage player profiles, statistics, and career information.',
      icon: <Users size={24} />,
      path: '/admin/players'
    },
    {
      title: 'Manage Clubs',
      description: 'Create and update club information, stadiums, and organizational details.',
      icon: <Building size={24} />,
      path: '/admin/clubs'
    },
    {
      title: 'Match Management',
      description: 'Schedule matches, update scores, and manage match events and statistics.',
      icon: <Calendar size={24} />,
      path: '/admin/matches'
    },
    {
      title: 'Transfer Records',
      description: 'Record player transfers, loan deals, and contract information.',
      icon: <ArrowRightLeft size={24} />,
      path: '/admin/transfers'
    },
    {
      title: 'League Management',
      description: 'Manage leagues, divisions, and competition structures.',
      icon: <Trophy size={24} />,
      path: '/admin/leagues'
    }
  ];

  const stats = [
    { label: 'Total Players', value: '1,247' },
    { label: 'Active Clubs', value: '64' },
    { label: 'Matches This Season', value: '342' },
    { label: 'Recent Transfers', value: '28' }
  ];

  return (
    <DashboardContainer>
      <Header>
        <Title>Admin Dashboard</Title>
        <Subtitle>Manage your football database with comprehensive data entry tools</Subtitle>
      </Header>

      <StatsContainer>
        {stats.map((stat, index) => (
          <StatCard key={index}>
            <StatNumber>{stat.value}</StatNumber>
            <StatLabel>{stat.label}</StatLabel>
          </StatCard>
        ))}
      </StatsContainer>

      <GridContainer>
        {dashboardItems.map((item, index) => (
          <DashboardCard key={index} to={item.path}>
            <CardIcon>{item.icon}</CardIcon>
            <CardTitle>{item.title}</CardTitle>
            <CardDescription>{item.description}</CardDescription>
          </DashboardCard>
        ))}
      </GridContainer>
    </DashboardContainer>
  );
};

export default AdminDashboard;