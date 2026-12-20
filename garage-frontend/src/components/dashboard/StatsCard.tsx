import { Box, Typography } from '@mui/material';

interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

const StatsCard = ({ title, value, icon, color }: StatsCardProps) => (
  <Box
    sx={{
      p: 2.5,
      borderRadius: 3,
      bgcolor: 'white',
      border: '1px solid #E6EBF0',
      display: 'flex',
      gap: 2,
      alignItems: 'center',
      height: '100%',
    }}
  >
    <Box
      sx={{
        width: 52,
        height: 52,
        borderRadius: 2,
        display: 'grid',
        placeItems: 'center',
        color,
        bgcolor: `${color}18`,
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography variant="body2" color="text.secondary">
        {title}
      </Typography>
      <Typography variant="h5">{value}</Typography>
    </Box>
  </Box>
);

export default StatsCard;
