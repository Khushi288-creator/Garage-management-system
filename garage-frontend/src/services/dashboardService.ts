import api from './api';

export interface GarageSettings {
  _id?: string;
  garageName: string;
  phone?: string;
  email?: string;
  address?: string;
  currency: string;
  taxRate: number;
}

export interface DashboardData {
  totalCustomers: number;
  totalVehicles: number;
  openServiceRequests: number;
  monthlyRevenue: number;
  revenueByMonth: Array<{ month: string; revenue: number; services: number }>;
  statusBreakdown: Array<{ status: string; count: number }>;
  recentActivity: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    status?: string;
    createdAt: string;
  }>;
}

const getDashboard = async () => {
  const response = await api.get<DashboardData>('/dashboard');
  return response.data;
};

const getSettings = async () => {
  const response = await api.get<GarageSettings>('/settings');
  return response.data;
};

const updateSettings = async (data: Partial<GarageSettings>) => {
  const response = await api.put<GarageSettings>('/settings', data);
  return response.data;
};

export default { getDashboard, getSettings, updateSettings };
