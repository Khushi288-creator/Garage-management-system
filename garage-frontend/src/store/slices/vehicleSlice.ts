import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import vehicleService, { Vehicle, VehicleInput } from '../../services/vehicleService';

interface VehicleState {
  vehicles: Vehicle[];
  currentVehicle: Vehicle | null;
  total: number;
  isLoading: boolean;
  isError: boolean;
  message: string;
}

const initialState: VehicleState = {
  vehicles: [],
  currentVehicle: null,
  total: 0,
  isLoading: false,
  isError: false,
  message: '',
};

const errorMessage = (error: unknown) => {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err.response?.data?.message || err.message || 'Request failed';
};

export const getVehicles = createAsyncThunk(
  'vehicles/getAll',
  async (params: { page: number; search: string; limit: number; make?: string }, thunkAPI) => {
    try {
      return await vehicleService.getVehicles(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

export const getVehicle = createAsyncThunk('vehicles/getOne', async (id: string, thunkAPI) => {
  try {
    return await vehicleService.getVehicle(id);
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

export const createVehicle = createAsyncThunk('vehicles/create', async (data: VehicleInput, thunkAPI) => {
  try {
    return await vehicleService.createVehicle(data);
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

export const updateVehicle = createAsyncThunk(
  'vehicles/update',
  async ({ id, data }: { id: string; data: VehicleInput }, thunkAPI) => {
    try {
      return await vehicleService.updateVehicle(id, data);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

export const removeVehicle = createAsyncThunk('vehicles/delete', async (id: string, thunkAPI) => {
  try {
    await vehicleService.deleteVehicle(id);
    return id;
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

const vehicleSlice = createSlice({
  name: 'vehicles',
  initialState,
  reducers: {
    resetVehicles: (state) => {
      state.isError = false;
      state.message = '';
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getVehicles.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getVehicles.fulfilled, (state, action) => {
        state.isLoading = false;
        state.vehicles = action.payload.vehicles;
        state.total = action.payload.total;
      })
      .addCase(getVehicles.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(getVehicle.fulfilled, (state, action) => {
        state.currentVehicle = action.payload;
        state.isLoading = false;
      })
      .addCase(createVehicle.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(createVehicle.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(createVehicle.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateVehicle.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateVehicle.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentVehicle = action.payload;
      })
      .addCase(updateVehicle.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(removeVehicle.fulfilled, (state, action) => {
        state.vehicles = state.vehicles.filter((vehicle) => vehicle._id !== action.payload);
      })
      .addCase(removeVehicle.rejected, (state, action) => {
        state.isError = true;
        state.message = action.payload as string;
      });
  },
});

export const { resetVehicles } = vehicleSlice.actions;
export default vehicleSlice.reducer;
