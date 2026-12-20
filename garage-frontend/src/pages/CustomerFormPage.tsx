import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import CustomerForm, { CustomerFormValues } from '../components/customers/CustomerForm';
import ErrorAlert from '../components/shared/ErrorAlert';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import { createCustomer, getCustomer, reset, updateCustomer } from '../store/slices/customerSlice';
import { AppDispatch, RootState } from '../store/store';

const CustomerFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { currentCustomer, isLoading, isError, message } = useSelector((state: RootState) => state.customers);

  useEffect(() => {
    dispatch(reset());
    if (id) dispatch(getCustomer(id));
  }, [dispatch, id]);

  const onSubmit = async (data: CustomerFormValues) => {
    const payload = { ...data, email: data.email || undefined };
    const action = id
      ? await dispatch(updateCustomer({ id, data: payload }))
      : await dispatch(createCustomer(payload));
    if (createCustomer.fulfilled.match(action) || updateCustomer.fulfilled.match(action)) {
      navigate('/customers');
    }
  };

  if (id && isLoading && !currentCustomer) return <LoadingSpinner />;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>{id ? 'Edit customer' : 'New customer'}</Typography>
      <ErrorAlert message={isError ? message : ''} />
      <CustomerForm
        onSubmit={onSubmit}
        isLoading={isLoading}
        initialData={id ? currentCustomer || undefined : undefined}
      />
    </Box>
  );
};

export default CustomerFormPage;
