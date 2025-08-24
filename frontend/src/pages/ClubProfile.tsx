import React from 'react';
import { useParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Club, Player } from '../types';
import { ArrowLeft, Building, MapPin, Calendar, Users, Trophy, Globe, User } from 'lucide-react';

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

const HeaderBanner = styled.div`
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  position: relative;
`;

const ClubLogo = styled.div`
  width: 100px;
  height: 100px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
`;

const HeaderContent = styled.div`
  padding: 2rem;
`;

const ClubName = styled.h1`
  font-size: 2.5rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 0.5rem;
`;

const ClubShortName = styled.div`
  background: #667eea;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  font-weight: 500;
  display: inline-block;
  margin-bottom: 1.5rem;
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

const Section = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  margin-bottom: 2rem;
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

const SquadGrid = styled.div`
  display: grid;
  gap: 1rem;
`;

const PositionGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const PositionTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 0.75rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #f0f0f0;
`;

const PlayersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
`;

const PlayerCard = styled(Link)`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  text-decoration: none;
  color: inherit;
  transition: all 0.3s ease;
  
  &:hover {
    background: #e9ecef;
    transform: translateY(-2px);
    text-decoration: none;
    color: inherit;
  }
`;

const PlayerAvatar = styled.div`
  width: 40px;
  height: 40px;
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

const PlayerName = styled.div`
  font-weight: 600;
  color: #333;
  margin-bottom: 0.25rem;
`;

const PlayerDetails = styled.div`
  font-size: 0.9rem;
  color: #666;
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

const WebsiteLink = styled.a`
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  
  &:hover {
    color: #5a67d8;
    text-decoration: underline;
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

const ClubProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Mock data for demonstration
  const mockClub: Club = {
    id: '1',
    name: 'Real Madrid CF',
    short_name: 'RMA',
    league_id: '1',
    city: 'Madrid',
    country: 'Spain',
    founded_year: 1902,
    stadium_name: 'Santiago Bernabéu',
    stadium_capacity: 81044,
    website_url: 'https://www.realmadrid.com',
    is_active: true,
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
  };

  const mockSquad: Player[] = [
    {
      id: '1',
      first_name: 'Karim',
      last_name: 'Benzema',
      full_name: 'Karim Benzema',
      date_of_birth: '1987-12-19',
      nationality: 'France',
      position: 'ST',
      jersey_number: 9,
      height: 185,
      weight: 81,
      preferred_foot: 'Right',
      is_active: true,
      age: 36,
      created_at: '',
      updated_at: ''
    },
    {
      id: '2',
      first_name: 'Luka',
      last_name: 'Modrić',
      full_name: 'Luka Modrić',
      date_of_birth: '1985-09-09',
      nationality: 'Croatia',
      position: 'CM',
      jersey_number: 10,
      height: 172,
      weight: 66,
      preferred_foot: 'Right',
      is_active: true,
      age: 38,
      created_at: '',
      updated_at: ''
    },
    {
      id: '3',
      first_name: 'Thibaut',
      last_name: 'Courtois',
      full_name: 'Thibaut Courtois',
      date_of_birth: '1992-05-11',
      nationality: 'Belgium',
      position: 'GK',
      jersey_number: 1,
      height: 200,
      weight: 96,
      preferred_foot: 'Left',
      is_active: true,
      age: 31,
      created_at: '',
      updated_at: ''
    },
    {
      id: '4',
      first_name: 'Sergio',
      last_name: 'Ramos',
      full_name: 'Sergio Ramos García',
      date_of_birth: '1986-03-30',
      nationality: 'Spain',
      position: 'CB',
      jersey_number: 4,
      height: 184,
      weight: 82,
      preferred_foot: 'Right',
      is_active: true,
      age: 37,
      created_at: '',
      updated_at: ''
    }
  ];

  if (!id) {
    return <ErrorMessage>Club ID not provided</ErrorMessage>;
  }

  const groupPlayersByPosition = (players: Player[]) => {
    const groups: { [key: string]: Player[] } = {
      'Goalkeepers': [],
      'Defenders': [],
      'Midfielders': [],
      'Forwards': []
    };

    players.forEach(player => {
      switch (player.position) {
        case 'GK':
          groups['Goalkeepers'].push(player);
          break;
        case 'CB':
        case 'LB':
        case 'RB':
          groups['Defenders'].push(player);
          break;
        case 'CDM':
        case 'CM':
        case 'CAM':
        case 'LM':
        case 'RM':
          groups['Midfielders'].push(player);
          break;
        case 'LW':
        case 'RW':
        case 'CF':
        case 'ST':
          groups['Forwards'].push(player);
          break;
        default:
          groups['Midfielders'].push(player);
      }
    });

    return groups;
  };

  const squadByPosition = groupPlayersByPosition(mockSquad);

  const formatCapacity = (capacity: number) => {
    return capacity.toLocaleString();
  };

  return (
    <ProfileContainer>
      <BackButton to="/clubs">
        <ArrowLeft size={20} />
        Back to Clubs
      </BackButton>

      <ProfileHeader>
        <HeaderBanner>
          <ClubLogo>
            <Building size={48} />
          </ClubLogo>
        </HeaderBanner>
        <HeaderContent>
          <ClubName>{mockClub.name}</ClubName>
          <ClubShortName>{mockClub.short_name}</ClubShortName>
          <BasicDetails>
            <DetailItem>
              <MapPin size={16} />
              {mockClub.city}, {mockClub.country}
            </DetailItem>
            {mockClub.founded_year && (
              <DetailItem>
                <Calendar size={16} />
                Founded {mockClub.founded_year}
              </DetailItem>
            )}
            {mockClub.league && (
              <DetailItem>
                <Trophy size={16} />
                {mockClub.league.name}
              </DetailItem>
            )}
            {mockClub.website_url && (
              <DetailItem>
                <Globe size={16} />
                <WebsiteLink href={mockClub.website_url} target="_blank" rel="noopener noreferrer">
                  Official Website
                </WebsiteLink>
              </DetailItem>
            )}
          </BasicDetails>
        </HeaderContent>
      </ProfileHeader>

      <ContentGrid>
        <Section>
          <SectionTitle>
            <Users size={24} />
            Squad
          </SectionTitle>
          <SquadGrid>
            {Object.entries(squadByPosition).map(([position, players]) => (
              players.length > 0 && (
                <PositionGroup key={position}>
                  <PositionTitle>{position}</PositionTitle>
                  <PlayersGrid>
                    {players.map((player) => (
                      <PlayerCard key={player.id} to={`/players/${player.id}`}>
                        <PlayerAvatar>
                          {player.jersey_number || '?'}
                        </PlayerAvatar>
                        <PlayerInfo>
                          <PlayerName>{player.full_name}</PlayerName>
                          <PlayerDetails>
                            {player.position} • {player.nationality} • {player.age} years
                          </PlayerDetails>
                        </PlayerInfo>
                      </PlayerCard>
                    ))}
                  </PlayersGrid>
                </PositionGroup>
              )
            ))}
          </SquadGrid>
        </Section>

        <div>
          <Section>
            <SectionTitle>
              <Building size={24} />
              Club Information
            </SectionTitle>
            <InfoGrid>
              <InfoItem>
                <InfoLabel>Full Name</InfoLabel>
                <InfoValue>{mockClub.name}</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>Short Name</InfoLabel>
                <InfoValue>{mockClub.short_name}</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>City</InfoLabel>
                <InfoValue>{mockClub.city}</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>Country</InfoLabel>
                <InfoValue>{mockClub.country}</InfoValue>
              </InfoItem>
              {mockClub.founded_year && (
                <InfoItem>
                  <InfoLabel>Founded</InfoLabel>
                  <InfoValue>{mockClub.founded_year}</InfoValue>
                </InfoItem>
              )}
              {mockClub.league && (
                <InfoItem>
                  <InfoLabel>League</InfoLabel>
                  <InfoValue>{mockClub.league.name}</InfoValue>
                </InfoItem>
              )}
            </InfoGrid>
          </Section>

          {mockClub.stadium_name && (
            <Section>
              <SectionTitle>
                <Building size={24} />
                Stadium
              </SectionTitle>
              <InfoGrid>
                <InfoItem>
                  <InfoLabel>Stadium Name</InfoLabel>
                  <InfoValue>{mockClub.stadium_name}</InfoValue>
                </InfoItem>
                {mockClub.stadium_capacity && (
                  <InfoItem>
                    <InfoLabel>Capacity</InfoLabel>
                    <InfoValue>{formatCapacity(mockClub.stadium_capacity)}</InfoValue>
                  </InfoItem>
                )}
              </InfoGrid>
            </Section>
          )}
        </div>
      </ContentGrid>
    </ProfileContainer>
  );
};

export default ClubProfile;