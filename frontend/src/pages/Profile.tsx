import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { User, Mail, Phone, MapPin, Calendar, Edit3, Save, X, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  color: #1a365d;
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
  font-weight: 700;
`;

const Subtitle = styled.p`
  color: #718096;
  margin: 0;
  font-size: 1.1rem;
`;

const ProfileCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  margin-bottom: 2rem;
`;

const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e2e8f0;
`;

const ProfileInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const Avatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  font-weight: 700;
`;

const UserDetails = styled.div`
  h2 {
    color: #1a365d;
    margin: 0 0 0.25rem 0;
    font-size: 1.5rem;
  }
  
  p {
    color: #718096;
    margin: 0;
    font-size: 1rem;
  }
`;

const RoleBadge = styled.span<{ role: string }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  background: ${props => props.role === 'admin' ? '#e6fffa' : '#f0f9ff'};
  color: ${props => props.role === 'admin' ? '#00695c' : '#0369a1'};
  border: 1px solid ${props => props.role === 'admin' ? '#4db6ac' : '#7dd3fc'};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'danger' }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  
  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background: #3182ce;
          color: white;
          &:hover {
            background: #2c5aa0;
          }
        `;
      case 'danger':
        return `
          background: #e53e3e;
          color: white;
          &:hover {
            background: #c53030;
          }
        `;
      default:
        return `
          background: #f7fafc;
          color: #4a5568;
          border: 1px solid #e2e8f0;
          &:hover {
            background: #edf2f7;
          }
        `;
    }
  }}
`;

const Form = styled.form`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div<{ fullWidth?: boolean }>`
  ${props => props.fullWidth && 'grid-column: 1 / -1;'}
`;

const Label = styled.label`
  display: block;
  color: #4a5568;
  font-weight: 500;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  }
  
  &:disabled {
    background: #f7fafc;
    color: #a0aec0;
    cursor: not-allowed;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s;
  background: white;
  
  &:focus {
    outline: none;
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
  }
  
  &:disabled {
    background: #f7fafc;
    color: #a0aec0;
    cursor: not-allowed;
  }
`;

const InputIcon = styled.div`
  position: absolute;
  left: 1rem;
  color: #a0aec0;
  z-index: 1;
`;

const StatsCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 1rem;
  background: #f7fafc;
  border-radius: 8px;
  
  h3 {
    color: #3182ce;
    font-size: 2rem;
    margin: 0 0 0.5rem 0;
    font-weight: 700;
  }
  
  p {
    color: #718096;
    margin: 0;
    font-size: 0.9rem;
  }
`;

const ErrorMessage = styled.div`
  background: #fed7d7;
  color: #c53030;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 1rem;
`;

const SuccessMessage = styled.div`
  background: #c6f6d5;
  color: #2d7d32;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 1rem;
`;

interface UserData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  role: string;
  joinDate: string;
}

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateProfile, logout, isLoading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userData, setUserData] = useState<UserData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: '',
    role: 'user',
    joinDate: ''
  });
  const [editData, setEditData] = useState<UserData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: '',
    role: 'user',
    joinDate: ''
  });

  const countries = [
    'United States', 'United Kingdom', 'Germany', 'France', 'Spain', 'Italy',
    'Brazil', 'Argentina', 'Mexico', 'Canada', 'Australia', 'Japan', 'Other'
  ];

  useEffect(() => {
    // Redirect if not authenticated
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Load user data from auth context
    if (user) {
      const userDataObj = {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || '',
        country: user.country || '',
        role: user.role,
        joinDate: user.joinDate
      };
      setUserData(userDataObj);
      setEditData(userDataObj);
    }
  }, [user, isAuthenticated, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditData(userData);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData(userData);
    setError('');
    setSuccess('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const result = await updateProfile({
      firstName: editData.firstName,
      lastName: editData.lastName,
      email: editData.email,
      phone: editData.phone,
      country: editData.country
    });
    
    if (result.success) {
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError(result.error || 'Failed to update profile. Please try again.');
    }
  };

  const handleLogout = () => {
    logout();
  };

  const getInitials = () => {
    if (!user) return 'U';
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Container>
      <Header>
        <Title>My Profile</Title>
        <Subtitle>Manage your account information and preferences</Subtitle>
      </Header>

      <ProfileCard>
        <ProfileHeader>
          <ProfileInfo>
            <Avatar>{getInitials()}</Avatar>
            <UserDetails>
              <h2>{user?.firstName} {user?.lastName}</h2>
              <p>{user?.email}</p>
              <RoleBadge role={user?.role || 'user'}>
                <Shield size={16} />
                {user?.role === 'admin' ? 'Administrator' : 'User'}
              </RoleBadge>
            </UserDetails>
          </ProfileInfo>
          
          <ActionButtons>
            {!isEditing ? (
              <>
                <Button onClick={handleEdit}>
                  <Edit3 size={16} />
                  Edit Profile
                </Button>
                <Button variant="danger" onClick={handleLogout}>
                  <LogOut size={16} />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="primary" onClick={handleSave} disabled={authLoading}>
                  <Save size={16} />
                  {authLoading ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button onClick={handleCancel}>
                  <X size={16} />
                  Cancel
                </Button>
              </>
            )}
          </ActionButtons>
        </ProfileHeader>

        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}

        <Form onSubmit={handleSave}>
          <FormGroup>
            <Label htmlFor="firstName">First Name</Label>
            <InputWrapper>
              <InputIcon>
                <User size={18} />
              </InputIcon>
              <Input
                type="text"
                id="firstName"
                name="firstName"
                value={isEditing ? editData.firstName : user?.firstName || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
                required
              />
            </InputWrapper>
          </FormGroup>

          <FormGroup>
            <Label htmlFor="lastName">Last Name</Label>
            <InputWrapper>
              <InputIcon>
                <User size={18} />
              </InputIcon>
              <Input
                type="text"
                id="lastName"
                name="lastName"
                value={isEditing ? editData.lastName : user?.lastName || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
                required
              />
            </InputWrapper>
          </FormGroup>

          <FormGroup fullWidth>
            <Label htmlFor="email">Email Address</Label>
            <InputWrapper>
              <InputIcon>
                <Mail size={18} />
              </InputIcon>
              <Input
                type="email"
                id="email"
                name="email"
                value={isEditing ? editData.email : user?.email || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
                required
              />
            </InputWrapper>
          </FormGroup>

          <FormGroup>
            <Label htmlFor="phone">Phone Number</Label>
            <InputWrapper>
              <InputIcon>
                <Phone size={18} />
              </InputIcon>
              <Input
                type="tel"
                id="phone"
                name="phone"
                value={isEditing ? editData.phone : user?.phone || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </InputWrapper>
          </FormGroup>

          <FormGroup>
            <Label htmlFor="country">Country</Label>
            <InputWrapper>
              <InputIcon>
                <MapPin size={18} />
              </InputIcon>
              <Select
                id="country"
                name="country"
                value={isEditing ? editData.country : user?.country || ''}
                onChange={handleInputChange}
                disabled={!isEditing}
              >
                {countries.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </Select>
            </InputWrapper>
          </FormGroup>

          <FormGroup fullWidth>
            <Label htmlFor="joinDate">Member Since</Label>
            <InputWrapper>
              <InputIcon>
                <Calendar size={18} />
              </InputIcon>
              <Input
                type="text"
                id="joinDate"
                value={formatDate(user?.joinDate || '')}
                disabled
              />
            </InputWrapper>
          </FormGroup>
        </Form>
      </ProfileCard>

      <StatsCard>
        <h3 style={{ color: '#1a365d', marginBottom: '1rem' }}>Account Statistics</h3>
        <StatsGrid>
          <StatItem>
            <h3>24</h3>
            <p>Contributions Made</p>
          </StatItem>
          <StatItem>
            <h3>156</h3>
            <p>Players Viewed</p>
          </StatItem>
          <StatItem>
            <h3>89</h3>
            <p>Matches Tracked</p>
          </StatItem>
          <StatItem>
            <h3>12</h3>
            <p>Favorite Clubs</p>
          </StatItem>
        </StatsGrid>
      </StatsCard>
    </Container>
  );
};

export default Profile;