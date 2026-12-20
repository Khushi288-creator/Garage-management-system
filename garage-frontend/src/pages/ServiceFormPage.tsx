import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import ServiceForm, { ServiceFormValues } from '../components/services/ServiceForm';
import ErrorAlert from '../components/shared/ErrorAlert';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import { createService, getService, resetServices, updateService } from '../store/slices/serviceSlice';
import { AppDispatch, RootState } from '../store/store';

const idOf = (value: unknown) => (typeof value === 'string' ? value : (value as { _id?: string })?._id || '');

const ServiceFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { currentService, isLoading, isError, message } = useSelector((state: RootState) => state.services);

  useEffect(() => {
    dispatch(resetServices());
    if (id) dispatch(getService(id));
  }, [dispatch, id]);

  const onSubmit = async (data: ServiceFormValues) => {
    const payload = {
      ...data,
      assignedMechanic: data.assignedMechanic || undefined,
      estimatedCompletion: data.estimatedCompletion || undefined,
      services: data.services.filter((line) => line.name),
      partsUsed: data.partsUsed.filter((part) => part.name),
    };
    const action = id
      ? await dispatch(updateService({ id, data: payload }))
      : await dispatch(createService(payload));
    if (createService.fulfilled.match(action) || updateService.fulfilled.match(action)) {
      navigate('/service-requests');
    }
  };

  if (id && !currentService) return <LoadingSpinner />;

  const initialData = id && currentService ? {
    customer: idOf(currentService.customer),
    vehicle: idOf(currentService.vehicle),
    description: currentService.description,
    status: currentService.status,
    priority: currentService.priority,
    estimatedCost: currentService.estimatedCost,
    actualCost: currentService.actualCost,
    estimatedCompletion: currentService.estimatedCompletion ? currentService.estimatedCompletion.slice(0, 10) : '',
    assignedMechanic: idOf(currentService.assignedMechanic),
    notes: currentService.notes || '',
    services: currentService.services.length ? currentService.services : [{ name: '', cost: 0, duration: 1 }],
    partsUsed: currentService.partsUsed,
  } : undefined;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>{id ? 'Edit service request' : 'New service request'}</Typography>
      <ErrorAlert message={isError ? message : ''} />
      <ServiceForm onSubmit={onSubmit} isLoading={isLoading} initialData={initialData} />
    </Box>
  );
};

export default ServiceFormPage;
