import { Box, Stack, Typography } from '@mui/material';
import StatusBadge from '../shared/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

interface Activity {
  id: string;
  type: string;
  title: string;
  message: string;
  status?: string;
  createdAt: string;
}

const RecentActivity = ({ items }: { items: Activity[] }) => {
  if (!items.length) {
    return <Typography color="text.secondary">No recent activity yet.</Typography>;
  }

  return (
    <Stack spacing={1.5} sx={{ overflow: 'auto', maxHeight: 320 }}>
      {items.map((item) => (
        <Box key={`${item.type}-${item.id}`} sx={{ pb: 1.5, borderBottom: '1px solid #EEF2F6' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
            <Typography fontWeight={700}>{item.title}</Typography>
            {item.status && <StatusBadge value={item.status} />}
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {item.message}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatDateTime(item.createdAt)}
          </Typography>
        </Box>
      ))}
    </Stack>
  );
};

export default RecentActivity;
