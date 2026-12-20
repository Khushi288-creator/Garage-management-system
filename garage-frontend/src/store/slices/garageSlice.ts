import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import dashboardService, { DashboardData, GarageSettings } from '../../services/dashboardService';

interface GarageState {
  dashboard: DashboardData | null;
  settings: GarageSettings | null;
  isLoading: boolean;
  message: string;
}

const initialState: GarageState = {
  dashboard: null,
  settings: null,
  isLoading: false,
  message: '',
};

const errorMessage = (error: unknown) => {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err.response?.data?.message || err.message || 'Request failed';
};

export const fetchDashboard = createAsyncThunk('garage/dashboard', async (_, thunkAPI) => {
  try {
    return await dashboardService.getDashboard();
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

export const fetchSettings = createAsyncThunk('garage/settings', async (_, thunkAPI) => {
  try {
    return await dashboardService.getSettings();
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

export const saveSettings = createAsyncThunk(
  'garage/saveSettings',
  async (data: Partial<GarageSettings>, thunkAPI) => {
    try {
      return await dashboardService.updateSettings(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

const garageSlice = createSlice({
  name: 'garage',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.isLoading = false;
        state.message = action.payload as string;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
      })
      .addCase(saveSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
        state.message = 'Settings saved';
      })
      .addCase(saveSettings.rejected, (state, action) => {
        state.message = action.payload as string;
      });
  },
});

export default garageSlice.reducer;
