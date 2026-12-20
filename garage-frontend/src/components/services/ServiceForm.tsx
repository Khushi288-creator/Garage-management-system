import { useEffect, useState } from 'react';
import { Resolver, useFieldArray, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Box, Button, CircularProgress, Grid, MenuItem, Paper, TextField, Typography } from '@mui/material';
import customerService, { Customer } from '../../services/customerService';
import vehicleService, { Vehicle } from '../../services/vehicleService';
import authService, { StaffUser } from '../../services/authService';
import { PRIORITIES, SERVICE_STATUSES, STATUS_LABELS } from '../../utils/constants';

const schema = yup.object({
  customer: yup.string().required('Customer is required'),
  vehicle: yup.string().required('Vehicle is required'),
  description: yup.string().required('Description is required'),
  status: yup.string().required(),
  priority: yup.string().required(),
  estimatedCost: yup.number().transform((value, original) => (original === '' || Number.isNaN(value) ? undefined : value)).optional(),
  actualCost: yup.number().transform((value, original) => (original === '' || Number.isNaN(value) ? undefined : value)).optional(),
  estimatedCompletion: yup.string().optional(),
  assignedMechanic: yup.string().optional(),
  notes: yup.string().optional(),
  services: yup.array().of(
    yup.object({
      name: yup.string().required('Service name is required'),
      description: yup.string().optional(),
      cost: yup.number().transform((value, original) => (original === '' || Number.isNaN(value) ? 0 : value)).optional(),
      duration: yup.number().transform((value, original) => (original === '' || Number.isNaN(value) ? 0 : value)).optional(),
    })
  ),
  partsUsed: yup.array().of(
    yup.object({
      name: yup.string().required('Part name is required'),
      quantity: yup.number().transform((value, original) => (original === '' || Number.isNaN(value) ? 0 : value)).optional(),
      unitPrice: yup.number().transform((value, original) => (original === '' || Number.isNaN(value) ? 0 : value)).optional(),
    })
  ),
});

export interface ServiceFormValues {
  customer: string;
  vehicle: string;
  description: string;
  status: string;
  priority: string;
  estimatedCost?: number;
  actualCost?: number;
  estimatedCompletion?: string;
  assignedMechanic?: string;
  notes?: string;
  services: Array<{ name: string; description?: string; cost?: number; duration?: number }>;
  partsUsed: Array<{ name: string; quantity?: number; unitPrice?: number }>;
}

interface ServiceFormProps {
  onSubmit: (data: ServiceFormValues) => void;
  isLoading?: boolean;
  initialData?: Partial<ServiceFormValues>;
}

const ServiceForm = ({ onSubmit, isLoading = false, initialData }: ServiceFormProps) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: yupResolver(schema) as Resolver<ServiceFormValues>,
    defaultValues: {
      customer: '',
      vehicle: '',
      description: '',
      status: 'pending',
      priority: 'medium',
      estimatedCompletion: '',
      assignedMechanic: '',
      notes: '',
      services: [{ name: '', description: '', cost: 0, duration: 1 }],
      partsUsed: [],
      ...initialData,
    },
  });
  const services = useFieldArray({ control, name: 'services' });
  const parts = useFieldArray({ control, name: 'partsUsed' });
  const customerId = watch('customer');
  const visibleVehicles = vehicles.filter((vehicle) => {
    const owner = typeof vehicle.customer === 'string' ? vehicle.customer : vehicle.customer?._id;
    return !customerId || owner === customerId;
  });

  useEffect(() => {
    customerService.getCustomers(1, '', 100).then((result) => setCustomers(result.customers)).catch(() => undefined);
    vehicleService.getVehicles({ page: 1, limit: 100 }).then((result) => setVehicles(result.vehicles)).catch(() => undefined);
    authService.getUsers().then(setStaff).catch(() => undefined);
  }, []);

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>Service Request</Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField select fullWidth label="Customer" defaultValue={initialData?.customer || ''} {...register('customer')} error={!!errors.customer} helperText={errors.customer?.message}>
              {customers.map((customer) => (
                <MenuItem key={customer._id} value={customer._id}>{customer.firstName} {customer.lastName}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField select fullWidth label="Vehicle" defaultValue={initialData?.vehicle || ''} {...register('vehicle')} error={!!errors.vehicle} helperText={errors.vehicle?.message}>
              {visibleVehicles.map((vehicle) => (
                <MenuItem key={vehicle._id} value={vehicle._id}>{vehicle.licensePlate} · {vehicle.make} {vehicle.model}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline minRows={2} label="Description" {...register('description')} error={!!errors.description} helperText={errors.description?.message} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select fullWidth label="Status" defaultValue={initialData?.status || 'pending'} {...register('status')}>
              {SERVICE_STATUSES.map((status) => <MenuItem key={status} value={status}>{STATUS_LABELS[status]}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select fullWidth label="Priority" defaultValue={initialData?.priority || 'medium'} {...register('priority')}>
              {PRIORITIES.map((priority) => <MenuItem key={priority} value={priority}>{priority}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField select fullWidth label="Assigned mechanic" defaultValue={initialData?.assignedMechanic || ''} {...register('assignedMechanic')}>
              <MenuItem value="">Unassigned</MenuItem>
              {staff.map((person) => <MenuItem key={person._id} value={person._id}>{person.username} ({person.role})</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Estimated cost" type="number" {...register('estimatedCost')} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Actual cost" type="number" {...register('actualCost')} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Estimated completion" type="date" InputLabelProps={{ shrink: true }} {...register('estimatedCompletion')} />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle1">Labor</Typography>
          </Grid>
          {services.fields.map((field, index) => (
            <Grid item xs={12} key={field.id}>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={4}><TextField fullWidth label="Service" {...register(`services.${index}.name`)} /></Grid>
                <Grid item xs={12} sm={3}><TextField fullWidth label="Cost" type="number" {...register(`services.${index}.cost`)} /></Grid>
                <Grid item xs={8} sm={3}><TextField fullWidth label="Hours" type="number" {...register(`services.${index}.duration`)} /></Grid>
                <Grid item xs={4} sm={2}><Button color="error" onClick={() => services.remove(index)}>Remove</Button></Grid>
              </Grid>
            </Grid>
          ))}
          <Grid item xs={12}><Button onClick={() => services.append({ name: '', cost: 0, duration: 1 })}>Add service line</Button></Grid>
          <Grid item xs={12}><Typography variant="subtitle1">Parts</Typography></Grid>
          {parts.fields.map((field, index) => (
            <Grid item xs={12} key={field.id}>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={4}><TextField fullWidth label="Part" {...register(`partsUsed.${index}.name`)} /></Grid>
                <Grid item xs={6} sm={3}><TextField fullWidth label="Qty" type="number" {...register(`partsUsed.${index}.quantity`)} /></Grid>
                <Grid item xs={6} sm={3}><TextField fullWidth label="Unit price" type="number" {...register(`partsUsed.${index}.unitPrice`)} /></Grid>
                <Grid item xs={12} sm={2}><Button color="error" onClick={() => parts.remove(index)}>Remove</Button></Grid>
              </Grid>
            </Grid>
          ))}
          <Grid item xs={12}><Button onClick={() => parts.append({ name: '', quantity: 1, unitPrice: 0 })}>Add part</Button></Grid>
          <Grid item xs={12}><TextField fullWidth multiline minRows={2} label="Notes" {...register('notes')} /></Grid>
          <Grid item xs={12}>
            <Box display="flex" justifyContent="flex-end" gap={2}>
              <Button variant="outlined" onClick={() => window.history.back()}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={isLoading}>
                {isLoading ? <CircularProgress size={24} /> : initialData?.description ? 'Update Request' : 'Create Request'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
};

export default ServiceForm;
