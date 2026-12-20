import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Box, Button, CircularProgress, Grid, Paper, TextField, Typography } from '@mui/material';
import { Customer } from '../../services/customerService';

const schema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup
    .string()
    .transform((value) => (value === '' ? undefined : value))
    .email('Invalid email format')
    .optional(),
  phone: yup.string().required('Phone number is required').matches(/^[0-9]{10}$/, 'Phone number must be 10 digits'),
  notes: yup.string().optional(),
  address: yup.object({
    street: yup.string().optional(),
    city: yup.string().optional(),
    state: yup.string().optional(),
    zipCode: yup.string().optional(),
  }),
});

export interface CustomerFormValues {
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  notes?: string;
  address: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
}

interface CustomerFormProps {
  onSubmit: (data: CustomerFormValues) => void;
  isLoading?: boolean;
  initialData?: Partial<Customer>;
}

const emptyValues: CustomerFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  notes: '',
  address: { street: '', city: '', state: '', zipCode: '' },
};

const CustomerForm = ({ onSubmit, isLoading = false, initialData }: CustomerFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      ...emptyValues,
      ...initialData,
      address: { ...emptyValues.address, ...initialData?.address },
    },
  });

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Customer Information
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="First Name" {...register('firstName')} error={!!errors.firstName} helperText={errors.firstName?.message} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Last Name" {...register('lastName')} error={!!errors.lastName} helperText={errors.lastName?.message} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Email" type="email" {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Phone" {...register('phone')} error={!!errors.phone} helperText={errors.phone?.message || '10 digits'} />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle1">Address</Typography>
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Street Address" {...register('address.street')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="City" {...register('address.city')} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth label="State" {...register('address.state')} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField fullWidth label="ZIP Code" {...register('address.zipCode')} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline minRows={2} label="Notes" {...register('notes')} />
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" justifyContent="flex-end" gap={2}>
              <Button variant="outlined" onClick={() => window.history.back()}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : initialData?._id ? 'Update Customer' : 'Create Customer'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
};

export default CustomerForm;
