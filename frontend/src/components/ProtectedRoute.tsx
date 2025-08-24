import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import styled from 'styled-components';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  redirectTo?: string;
}

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #f7fafc;
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  color: #4a5568;
  font-size: 1.1rem;
  
  svg {
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;

const UnauthorizedContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #f7fafc;
  padding: 2rem;
  text-align: center;
`;

const UnauthorizedCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 3rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 100%;
`;

const UnauthorizedTitle = styled.h1`
  color: #e53e3e;
  font-size: 2rem;
  margin: 0 0 1rem 0;
  font-weight: 700;
`;

const UnauthorizedMessage = styled.p`
  color: #718096;
  font-size: 1.1rem;
  margin: 0 0 2rem 0;
  line-height: 1.6;
`;

const BackButton = styled.button`
  background: #3182ce;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.875rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #2c5aa0;
    transform: translateY(-2px);
  }
`;

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireAdmin = false, 
  redirectTo = '/login' 
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <LoadingContainer>
        <LoadingSpinner>
          <Loader2 size={24} />
          Checking authentication...
        </LoadingSpinner>
      </LoadingContainer>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Navigate 
        to={redirectTo} 
        state={{ from: location.pathname }} 
        replace 
      />
    );
  }

  // Check admin requirement
  if (requireAdmin && user?.role !== 'admin') {
    return (
      <UnauthorizedContainer>
        <UnauthorizedCard>
          <UnauthorizedTitle>Access Denied</UnauthorizedTitle>
          <UnauthorizedMessage>
            You don't have permission to access this page. 
            Administrator privileges are required.
          </UnauthorizedMessage>
          <BackButton onClick={() => window.history.back()}>
            Go Back
          </BackButton>
        </UnauthorizedCard>
      </UnauthorizedContainer>
    );
  }

  // Render protected content
  return <>{children}</>;
};

export default ProtectedRoute;