import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export const useAuth = () => {
  const navigate = useNavigate();

  const login = async (credentials: any) => {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    navigate('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  return { user, login, logout, isAuthenticated: !!user };
};
