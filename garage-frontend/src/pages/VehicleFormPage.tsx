import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import VehicleForm from '../components/vehicles/VehicleForm';
import ErrorAlert from '../components/shared/ErrorAlert';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import { VehicleInput } from '../services/vehicleService';
import { createVehicle, getVehicle, resetVehicles, updateVehicle } from '../store/slices/vehicleSlice';
import { AppDispatch, RootState } from '../store/store';

const VehicleFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { currentVehicle, isLoading, isError, message } = useSelector((state: RootState) => state.vehicles);

  useEffect(() => {
    dispatch(resetVehicles());
    if (id) dispatch(getVehicle(id));
  }, [dispatch, id]);

  const onSubmit = async (data: VehicleInput) => {
    const payload = { ...data, vin: data.vin || undefined };
    const action = id
      ? await dispatch(updateVehicle({ id, data: payload }))
      : await dispatch(createVehicle(payload));
    if (createVehicle.fulfilled.match(action) || updateVehicle.fulfilled.match(action)) {
      navigate('/vehicles');
    }
  };

  if (id && !currentVehicle) return <LoadingSpinner />;

  const customerId = currentVehicle && typeof currentVehicle.customer !== 'string' ? currentVehicle.customer._id : '';

  return (
    <Box>
      <Typography variant="h4" gutterBottom>{id ? 'Edit vehicle' : 'New vehicle'}</Typography>
      <ErrorAlert message={isError ? message : ''} />
      <VehicleForm
        onSubmit={onSubmit}
        isLoading={isLoading}
        initialData={id && currentVehicle ? {
          licensePlate: currentVehicle.licensePlate,
          make: currentVehicle.make,
          model: currentVehicle.model,
          year: currentVehicle.year,
          color: currentVehicle.color,
          vin: currentVehicle.vin,
          mileage: currentVehicle.mileage,
          customer: customerId,
        } : undefined}
      />
    </Box>
  );
};

export default VehicleFormPage;
