import { useEffect, useState } from 'react';
import { Resolver, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Box, Button, CircularProgress, Grid, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { VEHICLE_MAKES } from '../../utils/constants';
import customerService, { Customer } from '../../services/customerService';
import { VehicleInput } from '../../services/vehicleService';

const schema = yup.object({
  licensePlate: yup.string().required('License plate is required'),
  make: yup.string().oneOf([...VEHICLE_MAKES]).required('Make is required'),
  model: yup.string().required('Model is required'),
  year: yup
    .number()
    .typeError('Year is required')
    .min(1990)
    .max(new Date().getFullYear() + 1)
    .required('Year is required'),
  color: yup.string().optional(),
  vin: yup.string().optional(),
  mileage: yup.number().transform((value, original) => (original === '' || Number.isNaN(value) ? undefined : value)).optional(),
  customer: yup.string().required('Customer is required'),
});

interface VehicleFormProps {
  onSubmit: (data: VehicleInput) => void;
  isLoading?: boolean;
  initialData?: Partial<VehicleInput>;
}

const VehicleForm = ({ onSubmit, isLoading = false, initialData }: VehicleFormProps) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VehicleInput>({
    resolver: yupResolver(schema) as Resolver<VehicleInput>,
    defaultValues: {
      licensePlate: '',
      make: 'Toyota',
      model: '',
      year: new Date().getFullYear(),
      color: '',
      vin: '',
      customer: '',
      ...initialData,
    },
  });

  useEffect(() => {
    customerService.getCustomers(1, '', 100).then((result) => setCustomers(result.customers)).catch(() => setCustomers([]));
  }, []);

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>Vehicle Information</Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField select fullWidth label="Customer" defaultValue={initialData?.customer || ''} {...register('customer')} error={!!errors.customer} helperText={errors.customer?.message}>
              {customers.map((customer) => (
                <MenuItem key={customer._id} value={customer._id}>
                  {customer.firstName} {customer.lastName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="License Plate" {...register('licensePlate')} error={!!errors.licensePlate} helperText={errors.licensePlate?.message} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select fullWidth label="Make" defaultValue={initialData?.make || 'Toyota'} {...register('make')} error={!!errors.make} helperText={errors.make?.message}>
              {VEHICLE_MAKES.map((make) => (
                <MenuItem key={make} value={make}>{make}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Model" {...register('model')} error={!!errors.model} helperText={errors.model?.message} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Year" type="number" {...register('year', { valueAsNumber: true })} error={!!errors.year} helperText={errors.year?.message} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Color" {...register('color')} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="VIN" {...register('vin')} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Mileage" type="number" {...register('mileage', { setValueAs: (value) => (value === '' ? undefined : Number(value)) })} />
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" justifyContent="flex-end" gap={2}>
              <Button variant="outlined" onClick={() => window.history.back()}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : initialData?.licensePlate ? 'Update Vehicle' : 'Create Vehicle'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
};

export default VehicleForm;
