import api from './api';

export interface ServiceLine {
  name: string;
  description?: string;
  cost?: number;
  duration?: number;
}

export interface PartLine {
  name: string;
  quantity?: number;
  unitPrice?: number;
  total?: number;
}

export interface ServiceRequest {
  _id: string;
  requestNumber: string;
  description: string;
  status: string;
  priority: string;
  estimatedCost?: number;
  actualCost?: number;
  totalCost?: number;
  estimatedCompletion?: string;
  completedDate?: string;
  notes?: string;
  services: ServiceLine[];
  partsUsed: PartLine[];
  vehicle: { _id: string; licensePlate?: string; make?: string; model?: string; year?: number } | string;
  customer: { _id: string; firstName?: string; lastName?: string; phone?: string } | string;
  assignedMechanic?: { _id: string; username?: string; role?: string } | string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceResponse {
  services: ServiceRequest[];
  total: number;
  totalPages: number;
  currentPage: number;
}

const getServices = async (params: {
  page?: number;
  search?: string;
  limit?: number;
  status?: string;
  priority?: string;
}) => {
  const response = await api.get<ServiceResponse>('/services', { params });
  return response.data;
};

const getService = async (id: string) => {
  const response = await api.get<ServiceRequest>(`/services/${id}`);
  return response.data;
};

const createService = async (data: Record<string, unknown>) => {
  const response = await api.post<ServiceRequest>('/services', data);
  return response.data;
};

const updateService = async (id: string, data: Record<string, unknown>) => {
  const response = await api.put<ServiceRequest>(`/services/${id}`, data);
  return response.data;
};

const updateStatus = async (id: string, status: string) => {
  const response = await api.patch<ServiceRequest>(`/services/${id}/status`, { status });
  return response.data;
};

const deleteService = async (id: string) => {
  await api.delete(`/services/${id}`);
};

export default { getServices, getService, createService, updateService, updateStatus, deleteService };
