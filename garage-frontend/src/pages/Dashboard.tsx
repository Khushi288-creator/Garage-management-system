import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Grid, Paper, Typography } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import BuildIcon from '@mui/icons-material/Build';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import StatsCard from '../components/dashboard/StatsCard';
import RevenueChart from '../components/dashboard/RevenueChart';
import RecentActivity from '../components/dashboard/RecentActivity';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import { fetchDashboard, fetchSettings } from '../store/slices/garageSlice';
import { AppDispatch, RootState } from '../store/store';
import { formatMoney } from '../utils/formatters';

const Dashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { dashboard, settings, isLoading } = useSelector((state: RootState) => state.garage);
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    dispatch(fetchDashboard());
    dispatch(fetchSettings());
  }, [dispatch]);

  if (isLoading && !dashboard) return <LoadingSpinner />;

  const currency = settings?.currency || 'USD';
  const stats = [
    { title: 'Total Customers', value: String(dashboard?.totalCustomers ?? 0), icon: <PeopleIcon />, color: '#0B3D5C' },
    { title: 'Active Vehicles', value: String(dashboard?.totalVehicles ?? 0), icon: <DirectionsCarIcon />, color: '#1F8A5B' },
    { title: 'Open Requests', value: String(dashboard?.openServiceRequests ?? 0), icon: <BuildIcon />, color: '#D97706' },
    { title: 'Monthly Revenue', value: formatMoney(dashboard?.monthlyRevenue, currency), icon: <AttachMoneyIcon />, color: '#7C3AED' },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Welcome back, {user?.username}. Here is the live state of the workshop.
      </Typography>
      <Grid container spacing={2}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.title}>
            <StatsCard {...stat} />
          </Grid>
        ))}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>Monthly revenue</Typography>
            <RevenueChart data={dashboard?.revenueByMonth || []} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" gutterBottom>Recent activity</Typography>
            <RecentActivity items={dashboard?.recentActivity || []} />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
