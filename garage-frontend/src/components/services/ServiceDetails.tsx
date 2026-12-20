import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Grid, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { AppDispatch, RootState } from '../../store/store';
import { getService } from '../../store/slices/serviceSlice';
import serviceRequestService from '../../services/serviceRequestService';
import LoadingSpinner from '../shared/LoadingSpinner';
import StatusBadge from '../shared/StatusBadge';
import { SERVICE_STATUSES, STATUS_LABELS } from '../../utils/constants';
import { formatMoney } from '../../utils/formatters';

const nameOf = (value: unknown, fallback: string) => {
  if (!value || typeof value === 'string') return fallback;
  const record = value as { firstName?: string; lastName?: string; licensePlate?: string; username?: string };
  return record.licensePlate || record.username || `${record.firstName || ''} ${record.lastName || ''}`.trim() || fallback;
};

const idOf = (value: unknown) => (typeof value === 'string' ? value : (value as { _id?: string })?._id);

const ServiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const currency = useSelector((state: RootState) => state.garage.settings?.currency || 'USD');
  const current = useSelector((state: RootState) => state.services.currentService);
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    if (id) dispatch(getService(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (current?.status) setStatus(current.status);
  }, [current?.status]);

  if (!current || current._id !== id) return <LoadingSpinner />;

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" mb={3} gap={2}>
        <Box>
          <Typography variant="h4">{current.requestNumber}</Typography>
          <Stack direction="row" spacing={1} alignItems="center" mt={1}>
            <StatusBadge value={current.status} />
            <StatusBadge value={current.priority} />
          </Stack>
        </Box>
        <Button variant="contained" onClick={() => navigate(`/service-requests/${current._id}/edit`)}>Edit request</Button>
      </Stack>
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>{current.description}</Typography>
            <Typography>Customer: {nameOf(current.customer, 'Customer')}</Typography>
            <Typography>Vehicle: {nameOf(current.vehicle, 'Vehicle')}</Typography>
            <Typography>Mechanic: {nameOf(current.assignedMechanic, 'Unassigned')}</Typography>
            <Typography sx={{ mt: 2 }} fontWeight={700}>Total {formatMoney(current.totalCost || current.actualCost, currency)}</Typography>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>Labor</Typography>
            {current.services.map((line, index) => (
              <Typography key={`${line.name}-${index}`}>{line.name} · {formatMoney(line.cost, currency)} · {line.duration || 0}h</Typography>
            ))}
            <Typography variant="subtitle1" sx={{ mt: 2 }}>Parts</Typography>
            {current.partsUsed.length === 0 && <Typography color="text.secondary">No parts recorded.</Typography>}
            {current.partsUsed.map((part, index) => (
              <Typography key={`${part.name}-${index}`}>{part.name} × {part.quantity} · {formatMoney(part.total, currency)}</Typography>
            ))}
            {current.notes && <Typography sx={{ mt: 2 }}>{current.notes}</Typography>}
          </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Update status</Typography>
            <TextField select fullWidth value={status} onChange={(event) => setStatus(event.target.value)}>
              {SERVICE_STATUSES.map((item) => <MenuItem key={item} value={item}>{STATUS_LABELS[item]}</MenuItem>)}
            </TextField>
            <Button
              sx={{ mt: 2 }}
              variant="contained"
              onClick={async () => {
                if (!id) return;
                await serviceRequestService.updateStatus(id, status);
                dispatch(getService(id));
              }}
            >
              Save status
            </Button>
            <Button sx={{ mt: 2, ml: 1 }} onClick={() => idOf(current.customer) && navigate(`/customers/${idOf(current.customer)}`)}>
              View customer
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ServiceDetails;
