import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { toast } from 'react-toastify';
import { API_BASE_URL } from '../config/api';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  studentId: string;
  department: string;
  year: string;
  isCouncilMember: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  checkTokenExpiration: () => boolean;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  studentId: string;
  department: string;
  year: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState<boolean>(true);

  // API_URL is now imported from centralized config

  // Initialize auth state from local storage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        
        if (storedToken) {
          // Check if token is valid
          const isValid = checkTokenValidity(storedToken);
          
          if (isValid) {
            // Set axios default headers
            axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
            
            // Get user profile
            const { data } = await axios.get(`${API_BASE_URL}/auth/profile`);
            setUser(data.user);
            setToken(storedToken);
          } else {
            // Token is invalid or expired
            localStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
          }
        }
      } catch (error) {
        console.error('Authentication error:', error);
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Check token validity
  const checkTokenValidity = (token: string) => {
    try {
      const decodedToken: any = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      
      return decodedToken.exp > currentTime;
    } catch (error) {
      return false;
    }
  };

  // Check token expiration
  const checkTokenExpiration = () => {
    if (!token) return false;
    return checkTokenValidity(token);
  };

  // Login user
  const login = async (email: string, password: string) => {
    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
      
      setUser(data.user);
      setToken(data.token);
      
      // Store token in local storage
      localStorage.setItem('token', data.token);
      
      // Set axios default headers
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      
      toast.success('Login successful');
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    }
  };

  // Register user
  const register = async (userData: RegisterData) => {
    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/register`, userData);
      
      setUser(data.user);
      setToken(data.token);
      
      // Store token in local storage
      localStorage.setItem('token', data.token);
      
      // Set axios default headers
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      
      toast.success('Registration successful');
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.response?.data?.message || 'Registration failed');
      throw error;
    }
  };

  // Logout user
  const logout = () => {
    setUser(null);
    setToken(null);
    
    // Remove token from local storage
    localStorage.removeItem('token');
    
    // Remove axios default headers
    delete axios.defaults.headers.common['Authorization'];
    
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        checkTokenExpiration
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};