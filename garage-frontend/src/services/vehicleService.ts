import api from './api';

export interface Vehicle {
  _id: string;
  licensePlate: string;
  make: string;
  model: string;
  year?: number;
  color?: string;
  vin?: string;
  mileage?: number;
  image?: string;
  customer: { _id: string; firstName?: string; lastName?: string; phone?: string; email?: string } | string;
  serviceHistory?: Array<{ _id: string; requestNumber?: string; status?: string; description?: string; createdAt?: string }>;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleResponse {
  vehicles: Vehicle[];
  total: number;
  totalPages: number;
  currentPage: number;
}

export interface VehicleInput {
  licensePlate: string;
  make: string;
  model: string;
  year?: number;
  color?: string;
  vin?: string;
  mileage?: number;
  customer: string;
}

const getVehicles = async (params: { page?: number; search?: string; limit?: number; make?: string }) => {
  const response = await api.get<VehicleResponse>('/vehicles', { params });
  return response.data;
};

const getVehicle = async (id: string) => {
  const response = await api.get<Vehicle>(`/vehicles/${id}`);
  return response.data;
};

const createVehicle = async (data: VehicleInput) => {
  const response = await api.post<Vehicle>('/vehicles', data);
  return response.data;
};

const updateVehicle = async (id: string, data: VehicleInput) => {
  const response = await api.put<Vehicle>(`/vehicles/${id}`, data);
  return response.data;
};

const deleteVehicle = async (id: string) => {
  await api.delete(`/vehicles/${id}`);
};

const uploadImage = async (id: string, file: File) => {
  const form = new FormData();
  form.append('image', file);
  const response = await api.post<Vehicle>(`/vehicles/${id}/image`, form);
  return response.data;
};

export default { getVehicles, getVehicle, createVehicle, updateVehicle, deleteVehicle, uploadImage };
