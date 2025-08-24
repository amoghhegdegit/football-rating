import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Users, Building, Calendar, ArrowRightLeft, Trophy, TrendingUp } from 'lucide-react';

const HomeContainer = styled.div`
  padding: 2rem 0;
`;

const Hero = styled.section`
  text-align: center;
  margin-bottom: 4rem;
  padding: 3rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

const HeroTitle = styled.h1`
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 1rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
`;

const HeroSubtitle = styled.p`
  font-size: 1.2rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 4rem;
`;

const StatCard = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }
`;

const StatIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  margin-bottom: 1rem;
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 1rem;
  color: #666;
  font-weight: 500;
`;

const QuickLinks = styled.section`
  margin-bottom: 4rem;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  font-weight: bold;
  text-align: center;
  margin-bottom: 2rem;
  color: #333;
`;

const LinksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const LinkCard = styled(Link)`
  display: block;
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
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

const LinkIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  margin-bottom: 1rem;
`;

const LinkTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #333;
`;

const LinkDescription = styled.p`
  color: #666;
  line-height: 1.5;
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
  font-size: 1.1rem;
`;

const Home: React.FC = () => {
  // Mock data for demonstration since backend might not be connected
  const mockStats = {
    players: 1250,
    clubs: 45,
    matches: 380,
    transfers: 156
  };

  const quickLinks = [
    {
      to: '/players',
      icon: Users,
      title: 'Browse Players',
      description: 'Explore detailed profiles of football players from various leagues and clubs.'
    },
    {
      to: '/clubs',
      icon: Building,
      title: 'Club Profiles',
      description: 'Discover club information, squad details, and recent performance statistics.'
    },
    {
      to: '/matches',
      icon: Calendar,
      title: 'Match Results',
      description: 'View recent match results, upcoming fixtures, and detailed match statistics.'
    },
    {
      to: '/standings',
      icon: Trophy,
      title: 'League Standings',
      description: 'Check current league tables and team positions across different competitions.'
    },
    {
      to: '/transfers',
      icon: ArrowRightLeft,
      title: 'Transfer Market',
      description: 'Stay updated with the latest player transfers, rumors, and market movements.'
    }
  ];

  return (
    <HomeContainer>
      <Hero>
        <HeroTitle>Football Database</HeroTitle>
        <HeroSubtitle>
          Your comprehensive source for football data, player statistics, club information, 
          match results, and transfer news from leagues around the world.
        </HeroSubtitle>
      </Hero>

      <StatsGrid>
        <StatCard>
          <StatIcon>
            <Users size={24} />
          </StatIcon>
          <StatNumber>{mockStats.players.toLocaleString()}</StatNumber>
          <StatLabel>Players</StatLabel>
        </StatCard>
        
        <StatCard>
          <StatIcon>
            <Building size={24} />
          </StatIcon>
          <StatNumber>{mockStats.clubs}</StatNumber>
          <StatLabel>Clubs</StatLabel>
        </StatCard>
        
        <StatCard>
          <StatIcon>
            <Calendar size={24} />
          </StatIcon>
          <StatNumber>{mockStats.matches}</StatNumber>
          <StatLabel>Matches</StatLabel>
        </StatCard>
        
        <StatCard>
          <StatIcon>
            <ArrowRightLeft size={24} />
          </StatIcon>
          <StatNumber>{mockStats.transfers}</StatNumber>
          <StatLabel>Transfers</StatLabel>
        </StatCard>
      </StatsGrid>

      <QuickLinks>
        <SectionTitle>Explore the Database</SectionTitle>
        <LinksGrid>
          {quickLinks.map(({ to, icon: Icon, title, description }) => (
            <LinkCard key={to} to={to}>
              <LinkIcon>
                <Icon size={20} />
              </LinkIcon>
              <LinkTitle>{title}</LinkTitle>
              <LinkDescription>{description}</LinkDescription>
            </LinkCard>
          ))}
        </LinksGrid>
      </QuickLinks>
    </HomeContainer>
  );
};

export default Home;