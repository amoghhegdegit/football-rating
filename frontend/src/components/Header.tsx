import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { Home, Users, Building, Calendar, Trophy, ArrowRightLeft, BarChart3, Settings, User, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const HeaderContainer = styled.header`
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled.div`
  font-size: 1.8rem;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Nav = styled.nav`
  display: flex;
  gap: 2rem;
  align-items: center;
`;

const NavLink = styled(Link)<{ $isActive: boolean }>`
  color: white;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;
  font-weight: 500;
  
  ${props => props.$isActive && `
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
  `}
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-2px);
  }
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  font-size: 0.9rem;
`;

const UserAvatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.8rem;
`;

const AuthButton = styled(Link)`
  color: white;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.1);
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: translateY(-2px);
  }
`;

const LogoutButton = styled.button`
  color: white;
  background: none;
  border: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;
  font-weight: 500;
  cursor: pointer;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-2px);
  }
`;

const Header: React.FC = () => {
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  
  const getNavItems = () => {
    const baseItems = [
      { path: '/', label: 'Home', icon: Home },
      { path: '/players', label: 'Players', icon: Users },
      { path: '/clubs', label: 'Clubs', icon: Building },
      { path: '/matches', label: 'Matches', icon: Calendar },
      { path: '/standings', label: 'Standings', icon: Trophy },
      { path: '/transfers', label: 'Transfers', icon: ArrowRightLeft },
      { path: '/market-insights', label: 'Market Insights', icon: BarChart3 },
    ];
    
    // Add admin link only for admin users
    if (user?.role === 'admin') {
      baseItems.push({ path: '/admin', label: 'Admin', icon: Settings });
    }
    
    return baseItems;
  };

  const getUserInitials = () => {
    if (!user) return '';
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <HeaderContainer>
      <HeaderContent>
        <Logo>
          <Trophy size={32} />
          Football Database
        </Logo>
        <Nav>
          {getNavItems().map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              $isActive={location.pathname === path}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </Nav>
        <UserSection>
          {isAuthenticated ? (
            <>
              <NavLink to="/profile" $isActive={location.pathname === '/profile'}>
                <UserAvatar>{getUserInitials()}</UserAvatar>
                {user?.firstName}
              </NavLink>
              <LogoutButton onClick={logout}>
                <LogOut size={16} />
                Logout
              </LogoutButton>
            </>
          ) : (
            <AuthButton to="/login">
              <LogIn size={16} />
              Login
            </AuthButton>
          )}
        </UserSection>
      </HeaderContent>
    </HeaderContainer>
  );
};

export default Header;