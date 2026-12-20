import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { Add, Delete, Edit, Visibility } from '@mui/icons-material';
import { useEffect } from 'react';
import { AppDispatch, RootState } from '../store/store';
import { getVehicles, removeVehicle } from '../store/slices/vehicleSlice';
import SearchBar from '../components/shared/SearchBar';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import ErrorAlert from '../components/shared/ErrorAlert';
import { VEHICLE_MAKES, canDeleteRecords, canWriteRecords } from '../utils/constants';

const Vehicles = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [make, setMake] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<number | null>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const role = useSelector((state: RootState) => state.auth.user?.role);
  const { vehicles, total, isLoading, isError, message } = useSelector((state: RootState) => state.vehicles);

  useEffect(() => {
    dispatch(getVehicles({ page: page + 1, search, limit: rowsPerPage, make }));
  }, [dispatch, page, search, rowsPerPage, make]);

  if (isLoading && vehicles.length === 0) return <LoadingSpinner />;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={2} flexWrap="wrap">
        <Typography variant="h4">Vehicles</Typography>
        {canWriteRecords(role) && (
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/vehicles/new')}>Add Vehicle</Button>
        )}
      </Box>
      <ErrorAlert message={isError ? message : ''} />
      <Paper>
        <Box p={2} display="grid" gridTemplateColumns={{ xs: '1fr', md: '2fr 1fr' }} gap={2}>
          <SearchBar
            placeholder="Search plate, model, VIN, or color..."
            onChange={(value) => {
              if (searchTimeout) window.clearTimeout(searchTimeout);
              const timeout = window.setTimeout(() => {
                setSearch(value);
                setPage(0);
              }, 400);
              setSearchTimeout(timeout);
            }}
          />
          <TextField
            select
            label="Make"
            value={make}
            onChange={(event) => {
              setMake(event.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="">All makes</MenuItem>
            {VEHICLE_MAKES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
          </TextField>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Plate</TableCell>
                <TableCell>Vehicle</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Mileage</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vehicles.length === 0 && (
                <TableRow><TableCell colSpan={5}>No vehicles match these filters.</TableCell></TableRow>
              )}
              {vehicles.map((vehicle) => {
                const customer = typeof vehicle.customer === 'string' ? null : vehicle.customer;
                return (
                  <TableRow key={vehicle._id} hover>
                    <TableCell>{vehicle.licensePlate}</TableCell>
                    <TableCell>{vehicle.year} {vehicle.make} {vehicle.model}</TableCell>
                    <TableCell>{customer ? `${customer.firstName} ${customer.lastName}` : '-'}</TableCell>
                    <TableCell>{vehicle.mileage?.toLocaleString() || '-'}</TableCell>
                    <TableCell>
                      <IconButton color="primary" onClick={() => navigate(`/vehicles/${vehicle._id}`)}><Visibility /></IconButton>
                      {canWriteRecords(role) && <IconButton onClick={() => navigate(`/vehicles/${vehicle._id}/edit`)}><Edit /></IconButton>}
                      {canDeleteRecords(role) && (
                        <IconButton color="error" onClick={() => {
                          if (window.confirm(`Delete ${vehicle.licensePlate}?`)) dispatch(removeVehicle(vehicle._id));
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

export default Vehicles;
