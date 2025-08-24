import React from 'react';
import { useParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Player, PlayerStats } from '../types';
import { ArrowLeft, User, MapPin, Calendar, Ruler, Weight, Target, Trophy, Clock, ArrowRightLeft } from 'lucide-react';

const ProfileContainer = styled.div`
  padding: 2rem 0;
`;

const BackButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  margin-bottom: 2rem;
  transition: color 0.3s ease;
  
  &:hover {
    color: #5a67d8;
    text-decoration: none;
  }
`;

const ProfileHeader = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 2rem;
`;

const HeaderContent = styled.div`
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 2rem;
  padding: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    text-align: center;
  }
`;

const PlayerImage = styled.div`
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  
  @media (max-width: 768px) {
    width: 150px;
    height: 150px;
    margin: 0 auto;
  }
`;

const PlayerInfo = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const PlayerName = styled.h1`
  font-size: 2.5rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 0.5rem;
`;

const PlayerPosition = styled.div`
  background: #667eea;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  font-weight: 500;
  align-self: flex-start;
  margin-bottom: 1rem;
  
  @media (max-width: 768px) {
    align-self: center;
  }
`;

const ClubInfo = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #667eea;
  text-decoration: none;
  font-size: 1.1rem;
  font-weight: 500;
  margin-bottom: 1rem;
  
  &:hover {
    color: #5a67d8;
    text-decoration: none;
  }
`;

const BasicDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`;

const StatsSection = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 2rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1.5rem;
`;

const StatCard = styled.div`
  text-align: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 12px;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  color: #666;
  font-weight: 500;
`;

const InfoSection = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  margin-bottom: 2rem;
`;

const InfoGrid = styled.div`
  display: grid;
  gap: 1rem;
`;

const InfoItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
`;

const InfoLabel = styled.span`
  color: #666;
  font-weight: 500;
`;

const InfoValue = styled.span`
  color: #333;
  font-weight: 600;
`;

const ActionButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #667eea;
  color: white;
  text-decoration: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
  margin-bottom: 1rem;
  
  &:hover {
    background: #5a67d8;
    transform: translateY(-2px);
    text-decoration: none;
    color: white;
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.1rem;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: #e74c3c;
  font-size: 1.1rem;
`;

const PlayerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Mock data for demonstration
  const mockPlayer: Player = {
    id: '1',
    first_name: 'Lionel',
    last_name: 'Messi',
    full_name: 'Lionel Andrés Messi',
    date_of_birth: '1987-06-24',
    nationality: 'Argentina',
    position: 'RW',
    jersey_number: 10,
    height: 170,
    weight: 72,
    preferred_foot: 'Left',
    market_value: 35000000,
    is_active: true,
    age: 36,
    club: {
      id: '1',
      name: 'Inter Miami CF',
      short_name: 'MIA',
      league_id: '1',
      city: 'Miami',
      country: 'USA',
      is_active: true,
      created_at: '',
      updated_at: ''
    },
    created_at: '',
    updated_at: ''
  };

  const mockStats: PlayerStats = {
    appearances: 42,
    goals: 25,
    assists: 16,
    yellow_cards: 3,
    red_cards: 0,
    minutes_played: 3420
  };

  if (!id) {
    return <ErrorMessage>Player ID not provided</ErrorMessage>;
  }

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <ProfileContainer>
      <BackButton to="/players">
        <ArrowLeft size={20} />
        Back to Players
      </BackButton>

      <ProfileHeader>
        <HeaderContent>
          <PlayerImage>
            <User size={64} />
          </PlayerImage>
          <PlayerInfo>
            <PlayerName>{mockPlayer.full_name}</PlayerName>
            <PlayerPosition>{mockPlayer.position}</PlayerPosition>
            {mockPlayer.club && (
              <ClubInfo to={`/clubs/${mockPlayer.club.id}`}>
                <User size={20} />
                {mockPlayer.club.name}
              </ClubInfo>
            )}
            <BasicDetails>
              <DetailItem>
                <MapPin size={16} />
                {mockPlayer.nationality}
              </DetailItem>
              <DetailItem>
                <Calendar size={16} />
                {calculateAge(mockPlayer.date_of_birth)} years old
              </DetailItem>
              {mockPlayer.jersey_number && (
                <DetailItem>
                  <Target size={16} />
                  #{mockPlayer.jersey_number}
                </DetailItem>
              )}
              {mockPlayer.preferred_foot && (
                <DetailItem>
                  <Target size={16} />
                  {mockPlayer.preferred_foot} footed
                </DetailItem>
              )}
            </BasicDetails>
          </PlayerInfo>
        </HeaderContent>
      </ProfileHeader>

      <ContentGrid>
        <StatsSection>
          <SectionTitle>
            <Trophy size={24} />
            Season Statistics
          </SectionTitle>
          <StatsGrid>
            <StatCard>
              <StatNumber>{mockStats.appearances}</StatNumber>
              <StatLabel>Appearances</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{mockStats.goals}</StatNumber>
              <StatLabel>Goals</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{mockStats.assists}</StatNumber>
              <StatLabel>Assists</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{mockStats.yellow_cards}</StatNumber>
              <StatLabel>Yellow Cards</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{mockStats.red_cards}</StatNumber>
              <StatLabel>Red Cards</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{Math.round(mockStats.minutes_played / 60)}</StatNumber>
              <StatLabel>Hours Played</StatLabel>
            </StatCard>
          </StatsGrid>
        </StatsSection>

        <div>
          <InfoSection>
            <SectionTitle>
              <User size={24} />
              Player Information
            </SectionTitle>
            <InfoGrid>
              <InfoItem>
                <InfoLabel>Full Name</InfoLabel>
                <InfoValue>{mockPlayer.full_name}</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>Date of Birth</InfoLabel>
                <InfoValue>{new Date(mockPlayer.date_of_birth).toLocaleDateString()}</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>Nationality</InfoLabel>
                <InfoValue>{mockPlayer.nationality}</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>Position</InfoLabel>
                <InfoValue>{mockPlayer.position}</InfoValue>
              </InfoItem>
              {mockPlayer.height && (
                <InfoItem>
                  <InfoLabel>Height</InfoLabel>
                  <InfoValue>{mockPlayer.height} cm</InfoValue>
                </InfoItem>
              )}
              {mockPlayer.weight && (
                <InfoItem>
                  <InfoLabel>Weight</InfoLabel>
                  <InfoValue>{mockPlayer.weight} kg</InfoValue>
                </InfoItem>
              )}
              {mockPlayer.preferred_foot && (
                <InfoItem>
                  <InfoLabel>Preferred Foot</InfoLabel>
                  <InfoValue>{mockPlayer.preferred_foot}</InfoValue>
                </InfoItem>
              )}
              {mockPlayer.market_value && (
                <InfoItem>
                  <InfoLabel>Market Value</InfoLabel>
                  <InfoValue>{formatCurrency(mockPlayer.market_value)}</InfoValue>
                </InfoItem>
              )}
            </InfoGrid>
          </InfoSection>
          
          <InfoSection>
            <SectionTitle>
              <ArrowRightLeft size={24} />
              Transfer Information
            </SectionTitle>
            <ActionButton to={`/transfers/player/${id}`}>
              <ArrowRightLeft size={16} />
              View Transfer History
            </ActionButton>
            <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>
              View detailed transfer history, market value trends, and career progression.
            </p>
          </InfoSection>
        </div>
      </ContentGrid>
    </ProfileContainer>
  );
};

export default PlayerProfile;