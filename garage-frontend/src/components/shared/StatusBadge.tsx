import { Chip } from '@mui/material';
import { STATUS_LABELS } from '../../utils/constants';

const colors: Record<string, 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'> = {
  pending: 'warning',
  diagnosing: 'info',
  waiting_parts: 'secondary',
  in_progress: 'primary',
  completed: 'success',
  cancelled: 'error',
  low: 'default',
  medium: 'info',
  high: 'warning',
  urgent: 'error',
};

const StatusBadge = ({ value }: { value?: string }) => {
  if (!value) return null;
  return <Chip size="small" label={STATUS_LABELS[value] || value} color={colors[value] || 'default'} />;
};

export default StatusBadge;
