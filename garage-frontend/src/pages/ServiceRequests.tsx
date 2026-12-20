import { Box, Button, IconButton, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Typography } from '@mui/material';
import { Add, Delete, Edit, Visibility } from '@mui/icons-material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/shared/SearchBar';
import StatusBadge from '../components/shared/StatusBadge';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import ErrorAlert from '../components/shared/ErrorAlert';
import { useServices } from '../hooks/useServices';
import { removeService } from '../store/slices/serviceSlice';
import { AppDispatch, RootState } from '../store/store';
import { PRIORITIES, SERVICE_STATUSES, STATUS_LABELS, canDeleteRecords } from '../utils/constants';
import { formatMoney } from '../utils/formatters';

const ServiceRequests = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<number | null>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const role = useSelector((state: RootState) => state.auth.user?.role);
  const currency = useSelector((state: RootState) => state.garage.settings?.currency || 'USD');
  const { services, total, isLoading, isError, message } = useServices(page + 1, search, rowsPerPage, status, priority);

  if (isLoading && services.length === 0) return <LoadingSpinner />;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={2} flexWrap="wrap">
        <Typography variant="h4">Service Requests</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/service-requests/new')}>New Request</Button>
      </Box>
      <ErrorAlert message={isError ? message : ''} />
      <Paper>
        <Box p={2} display="grid" gridTemplateColumns={{ xs: '1fr', md: '2fr 1fr 1fr' }} gap={2}>
          <SearchBar
            placeholder="Search request number or description..."
            onChange={(value) => {
              if (searchTimeout) window.clearTimeout(searchTimeout);
              const timeout = window.setTimeout(() => {
                setSearch(value);
                setPage(0);
              }, 400);
              setSearchTimeout(timeout);
            }}
          />
          <TextField select label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }}>
            <MenuItem value="">All statuses</MenuItem>
            {SERVICE_STATUSES.map((item) => <MenuItem key={item} value={item}>{STATUS_LABELS[item]}</MenuItem>)}
          </TextField>
          <TextField select label="Priority" value={priority} onChange={(event) => { setPriority(event.target.value); setPage(0); }}>
            <MenuItem value="">All priorities</MenuItem>
            {PRIORITIES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
          </TextField>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Request</TableCell>
                <TableCell>Vehicle</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {services.length === 0 && <TableRow><TableCell colSpan={6}>No service requests match these filters.</TableCell></TableRow>}
              {services.map((service) => {
                const vehicle = typeof service.vehicle === 'string' ? service.vehicle : service.vehicle?.licensePlate;
                return (
                  <TableRow key={service._id} hover>
                    <TableCell>
                      <Typography fontWeight={700}>{service.requestNumber}</Typography>
                      <Typography variant="body2" color="text.secondary">{service.description}</Typography>
                    </TableCell>
                    <TableCell>{vehicle}</TableCell>
                    <TableCell><StatusBadge value={service.status} /></TableCell>
                    <TableCell><StatusBadge value={service.priority} /></TableCell>
                    <TableCell>{formatMoney(service.totalCost, currency)}</TableCell>
                    <TableCell>
                      <IconButton color="primary" onClick={() => navigate(`/service-requests/${service._id}`)}><Visibility /></IconButton>
                      <IconButton onClick={() => navigate(`/service-requests/${service._id}/edit`)}><Edit /></IconButton>
                      {canDeleteRecords(role) && (
                        <IconButton color="error" onClick={() => {
                          if (window.confirm(`Delete ${service.requestNumber}?`)) dispatch(removeService(service._id));
                        }}><Delete /></IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_event, next) => setPage(next)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>
    </Box>
  );
};

export default ServiceRequests;
