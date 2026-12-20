import { format } from 'date-fns';

export const formatDate = (value?: string | Date | null) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return format(date, 'dd MMM yyyy');
};

export const formatDateTime = (value?: string | Date | null) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return format(date, 'dd MMM yyyy, HH:mm');
};

export const formatMoney = (amount?: number | null, currency = 'USD') => {
  const value = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

export const titleCase = (value?: string) =>
  (value || '').replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

export const assetUrl = (path?: string) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const origin = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${origin}${path}`;
};
