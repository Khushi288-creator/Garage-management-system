import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';
import { Add, Delete, Edit, Visibility } from '@mui/icons-material';
import { AppDispatch, RootState } from '../store/store';
import { removeCustomer, reset } from '../store/slices/customerSlice';
import { useCustomers } from '../hooks/useCustomers';
import SearchBar from '../components/shared/SearchBar';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import ErrorAlert from '../components/shared/ErrorAlert';
import { formatDate } from '../utils/formatters';
import { canDeleteRecords, canWriteRecords } from '../utils/constants';

const Customers = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<number | null>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const role = useSelector((state: RootState) => state.auth.user?.role);
  const { customers, total, isLoading, isError, message } = useCustomers(page + 1, search, rowsPerPage);

  const handleSearchChange = (value: string) => {
    if (searchTimeout) window.clearTimeout(searchTimeout);
    const timeout = window.setTimeout(() => {
      setSearch(value);
      setPage(0);
    }, 400);
    setSearchTimeout(timeout);
  };

  if (isLoading && customers.length === 0) return <LoadingSpinner />;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={2} flexWrap="wrap">
        <Typography variant="h4">Customers</Typography>
        {canWriteRecords(role) && (
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/customers/new')}>
            Add Customer
          </Button>
        )}
      </Box>
      <ErrorAlert message={isError ? message : ''} />
      <Paper>
        <Box p={2}>
          <SearchBar placeholder="Search customers by name, email, or phone..." onChange={handleSearchChange} />
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Vehicles</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>No customers match this search.</TableCell>
                </TableRow>
              )}
              {customers.map((customer) => (
                <TableRow key={customer._id} hover>
                  <TableCell>{customer.firstName} {customer.lastName}</TableCell>
                  <TableCell>{customer.email || '-'}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>{customer.vehicles?.length || 0}</TableCell>
                  <TableCell>{formatDate(customer.createdAt)}</TableCell>
                  <TableCell>
                    <IconButton color="primary" onClick={() => navigate(`/customers/${customer._id}`)}><Visibility /></IconButton>
                    {canWriteRecords(role) && (
                      <IconButton color="secondary" onClick={() => navigate(`/customers/${customer._id}/edit`)}><Edit /></IconButton>
                    )}
                    {canDeleteRecords(role) && (
                      <IconButton
                        color="error"
                        onClick={() => {
                          if (window.confirm(`Delete ${customer.firstName} ${customer.lastName}?`)) {
                            dispatch(removeCustomer(customer._id)).then(() => dispatch(reset()));
                          }
                        }}
                      >
                        <Delete />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>
    </Box>
  );
};

export default Customers;
