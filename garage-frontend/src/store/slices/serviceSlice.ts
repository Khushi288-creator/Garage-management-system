import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import serviceRequestService, { ServiceRequest } from '../../services/serviceRequestService';

interface ServiceState {
  services: ServiceRequest[];
  currentService: ServiceRequest | null;
  total: number;
  isLoading: boolean;
  isError: boolean;
  message: string;
}

const initialState: ServiceState = {
  services: [],
  currentService: null,
  total: 0,
  isLoading: false,
  isError: false,
  message: '',
};

const errorMessage = (error: unknown) => {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err.response?.data?.message || err.message || 'Request failed';
};

export const getServices = createAsyncThunk(
  'services/getAll',
  async (
    params: { page: number; search: string; limit: number; status?: string; priority?: string },
    thunkAPI
  ) => {
    try {
      return await serviceRequestService.getServices(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

export const getService = createAsyncThunk('services/getOne', async (id: string, thunkAPI) => {
  try {
    return await serviceRequestService.getService(id);
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

export const createService = createAsyncThunk(
  'services/create',
  async (data: Record<string, unknown>, thunkAPI) => {
    try {
      return await serviceRequestService.createService(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

export const updateService = createAsyncThunk(
  'services/update',
  async ({ id, data }: { id: string; data: Record<string, unknown> }, thunkAPI) => {
    try {
      return await serviceRequestService.updateService(id, data);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

export const removeService = createAsyncThunk('services/delete', async (id: string, thunkAPI) => {
  try {
    await serviceRequestService.deleteService(id);
    return id;
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

const serviceSlice = createSlice({
  name: 'services',
  initialState,
  reducers: {
    resetServices: (state) => {
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getServices.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getServices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.services = action.payload.services;
        state.total = action.payload.total;
      })
      .addCase(getServices.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(getService.fulfilled, (state, action) => {
        state.currentService = action.payload;
      })
      .addCase(createService.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createService.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(createService.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(updateService.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateService.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentService = action.payload;
      })
      .addCase(updateService.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(removeService.fulfilled, (state, action) => {
        state.services = state.services.filter((item) => item._id !== action.payload);
      })
      .addCase(removeService.rejected, (state, action) => {
        state.isError = true;
        state.message = action.payload as string;
      });
  },
});

export const { resetServices } = serviceSlice.actions;
export default serviceSlice.reducer;
