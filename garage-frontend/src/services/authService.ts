import api from './api';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  _id: string;
  username: string;
  email: string;
  role: string;
  token: string;
  isActive?: boolean;
}

export interface StaffUser {
  _id: string;
  username: string;
  email: string;
  role: string;
}

const register = async (userData: RegisterData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/register', userData);
  return response.data;
};

const login = async (userData: LoginData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', userData);
  return response.data;
};

const logout = (): void => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

const getCurrentUser = (): AuthResponse | null => {
  const userStr = localStorage.getItem('user');
  if (userStr) return JSON.parse(userStr);
  return null;
};

const updateProfile = async (data: { username?: string; email?: string }) => {
  const response = await api.put<AuthResponse>('/auth/profile', data);
  return response.data;
};

const updatePassword = async (data: { currentPassword: string; newPassword: string }) => {
  const response = await api.put<{ message: string }>('/auth/password', data);
  return response.data;
};

const getUsers = async (role?: string) => {
  const response = await api.get<StaffUser[]>('/auth/users', { params: { role } });
  return response.data;
};

export default {
  register,
  login,
  logout,
  getCurrentUser,
  updateProfile,
  updatePassword,
  getUsers,
};
