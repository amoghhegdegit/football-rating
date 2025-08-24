import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'user';
  phone?: string;
  country?: string;
  joinDate: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  register: (userData: RegisterData) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (userData: Partial<User>) => Promise<{ success: boolean; error?: string }>;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  country?: string;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Mock user data
  const mockUsers = {
    'admin@football.com': {
      id: '1',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@football.com',
      role: 'admin' as const,
      phone: '+1 (555) 123-4567',
      country: 'United States',
      joinDate: '2024-01-01',
      password: 'admin123'
    },
    'user@football.com': {
      id: '2',
      firstName: 'Regular',
      lastName: 'User',
      email: 'user@football.com',
      role: 'user' as const,
      phone: '+1 (555) 987-6543',
      country: 'United Kingdom',
      joinDate: '2024-01-15',
      password: 'user123'
    }
  };

  useEffect(() => {
    // Check for existing authentication on app load
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const userEmail = localStorage.getItem('userEmail');
        
        if (token && userEmail) {
          // In a real app, you would validate the token with your backend
          const userData = mockUsers[userEmail as keyof typeof mockUsers];
          if (userData) {
            const { password, ...userWithoutPassword } = userData;
            setUser(userWithoutPassword);
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        // Clear invalid auth data
        localStorage.removeItem('authToken');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const userData = mockUsers[email as keyof typeof mockUsers];
      
      if (!userData || userData.password !== password) {
        return {
          success: false,
          error: 'Invalid email or password. Try admin@football.com/admin123 or user@football.com/user123'
        };
      }
      
      // Remove password from user data
      const { password: _, ...userWithoutPassword } = userData;
      
      // Store auth data
      localStorage.setItem('authToken', 'mock-jwt-token-' + Date.now());
      localStorage.setItem('userEmail', email);
      localStorage.setItem('userRole', userData.role);
      localStorage.setItem('userName', `${userData.firstName} ${userData.lastName}`);
      
      setUser(userWithoutPassword);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'An error occurred during login. Please try again.'
      };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Check if user already exists
      if (mockUsers[userData.email as keyof typeof mockUsers]) {
        return {
          success: false,
          error: 'An account with this email already exists.'
        };
      }
      
      // In a real app, you would send this data to your backend
      // For now, we'll just simulate a successful registration
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'An error occurred during registration. Please try again.'
      };
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updatedData: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (!user) {
        return {
          success: false,
          error: 'No user logged in.'
        };
      }
      
      // Update user data
      const updatedUser = { ...user, ...updatedData };
      setUser(updatedUser);
      
      // Update localStorage
      localStorage.setItem('userName', `${updatedUser.firstName} ${updatedUser.lastName}`);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to update profile. Please try again.'
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    // Clear auth data
    localStorage.removeItem('authToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    
    setUser(null);
    navigate('/login');
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    register,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;