import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Chip, Grid, Paper, Stack, Typography } from '@mui/material';
import { AppDispatch, RootState } from '../../store/store';
import { getCustomer } from '../../store/slices/customerSlice';
import LoadingSpinner from '../shared/LoadingSpinner';
import ErrorAlert from '../shared/ErrorAlert';
import { formatDate } from '../../utils/formatters';

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { currentCustomer, isLoading, message, isError } = useSelector((state: RootState) => state.customers);

  useEffect(() => {
    if (id) dispatch(getCustomer(id));
  }, [dispatch, id]);

  if (isLoading && !currentCustomer) return <LoadingSpinner />;

  if (!currentCustomer) {
    return <ErrorAlert message={isError ? message : 'Customer not found'} />;
  }

  const address = [
    currentCustomer.address?.street,
    currentCustomer.address?.city,
    currentCustomer.address?.state,
    currentCustomer.address?.zipCode,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} mb={3} gap={2}>
        <Box>
          <Typography variant="h4">
            {currentCustomer.firstName} {currentCustomer.lastName}
          </Typography>
          <Typography color="text.secondary">Customer since {formatDate(currentCustomer.createdAt)}</Typography>
        </Box>
        <Button variant="contained" onClick={() => navigate(`/customers/${currentCustomer._id}/edit`)}>
          Edit customer
        </Button>
      </Stack>
      <Grid container spacing={2}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Contact</Typography>
            <Typography>{currentCustomer.email || 'No email'}</Typography>
            <Typography>{currentCustomer.phone}</Typography>
            <Typography color="text.secondary" sx={{ mt: 2 }}>{address || 'No address on file'}</Typography>
            {currentCustomer.notes && <Typography sx={{ mt: 2 }}>{currentCustomer.notes}</Typography>}
          </Paper>
        </Grid>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Vehicles</Typography>
            <Stack spacing={1}>
              {(currentCustomer.vehicles || []).length === 0 && <Typography color="text.secondary">No vehicles linked.</Typography>}
              {(currentCustomer.vehicles || []).map((vehicle) => (
                <Stack key={vehicle._id} direction="row" justifyContent="space-between" alignItems="center">
                  <Button onClick={() => navigate(`/vehicles/${vehicle._id}`)}>{vehicle.licensePlate}</Button>
                  <Chip label={`${vehicle.year || ''} ${vehicle.make || ''} ${vehicle.model || ''}`} />
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomerDetails;
