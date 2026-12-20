export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export const ROLES = ['admin', 'manager', 'mechanic', 'receptionist'] as const;

export const VEHICLE_MAKES = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'BMW', 'Mercedes', 'Other'] as const;

export const SERVICE_STATUSES = [
  'pending',
  'diagnosing',
  'waiting_parts',
  'in_progress',
  'completed',
  'cancelled',
] as const;

export const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'] as const;

export const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  diagnosing: 'Diagnosing',
  waiting_parts: 'Waiting for parts',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const canWriteRecords = (role?: string) => ['admin', 'manager', 'receptionist'].includes(role || '');

export const canDeleteRecords = (role?: string) => ['admin', 'manager'].includes(role || '');

export const canEditSettings = (role?: string) => ['admin', 'manager'].includes(role || '');
