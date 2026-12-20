import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Grid, Paper, Stack, Typography } from '@mui/material';
import { AppDispatch, RootState } from '../../store/store';
import { getVehicle } from '../../store/slices/vehicleSlice';
import vehicleService from '../../services/vehicleService';
import LoadingSpinner from '../shared/LoadingSpinner';
import { assetUrl, formatDate } from '../../utils/formatters';
import { canWriteRecords } from '../../utils/constants';

const customerName = (customer: unknown) => {
  if (!customer || typeof customer === 'string') return 'Customer';
  const record = customer as { firstName?: string; lastName?: string };
  return `${record.firstName || ''} ${record.lastName || ''}`.trim();
};

const VehicleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { currentVehicle } = useSelector((state: RootState) => state.vehicles);
  const role = useSelector((state: RootState) => state.auth.user?.role);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (id) dispatch(getVehicle(id));
  }, [dispatch, id]);

  if (!currentVehicle || currentVehicle._id !== id) return <LoadingSpinner />;

  const customerId = typeof currentVehicle.customer === 'string' ? currentVehicle.customer : currentVehicle.customer?._id;

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" mb={3} gap={2}>
        <Box>
          <Typography variant="h4">{currentVehicle.licensePlate}</Typography>
          <Typography color="text.secondary">
            {currentVehicle.year} {currentVehicle.make} {currentVehicle.model}
          </Typography>
        </Box>
        {canWriteRecords(role) && (
          <Button variant="contained" onClick={() => navigate(`/vehicles/${currentVehicle._id}/edit`)}>
            Edit vehicle
          </Button>
        )}
      </Stack>
      <Grid container spacing={2}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            {(preview || currentVehicle.image) && (
              <Box
                component="img"
                src={preview || assetUrl(currentVehicle.image)}
                alt={currentVehicle.licensePlate}
                sx={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 2, mb: 2 }}
              />
            )}
            <Typography>Color: {currentVehicle.color || '-'}</Typography>
            <Typography>VIN: {currentVehicle.vin || '-'}</Typography>
            <Typography>Mileage: {currentVehicle.mileage?.toLocaleString() || '-'}</Typography>
            <Typography sx={{ mt: 1 }}>
              Owner:{' '}
              <Button size="small" onClick={() => customerId && navigate(`/customers/${customerId}`)}>
                {customerName(currentVehicle.customer)}
              </Button>
            </Typography>
            {canWriteRecords(role) && (
              <Button variant="outlined" component="label" sx={{ mt: 2 }}>
                Upload image
                <input
                  hidden
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file || !id) return;
                    const updated = await vehicleService.uploadImage(id, file);
                    setPreview(assetUrl(updated.image));
                    dispatch(getVehicle(id));
                  }}
                />
              </Button>
            )}
          </Paper>
        </Grid>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Service history</Typography>
            <Stack spacing={1.5}>
              {(currentVehicle.serviceHistory || []).length === 0 && (
                <Typography color="text.secondary">No service history yet.</Typography>
              )}
              {(currentVehicle.serviceHistory || []).map((job) => (
                <Stack key={job._id} direction="row" justifyContent="space-between">
                  <Button onClick={() => navigate(`/service-requests/${job._id}`)}>{job.requestNumber || 'Request'}</Button>
                  <Typography color="text.secondary">{job.status} · {formatDate(job.createdAt)}</Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default VehicleDetails;
