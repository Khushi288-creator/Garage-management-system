import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import customerService, { Customer } from '../../services/customerService';

interface CustomerState {
  customers: Customer[];
  currentCustomer: Customer | null;
  total: number;
  totalPages: number;
  currentPage: number;
  isError: boolean;
  isSuccess: boolean;
  isLoading: boolean;
  message: string;
}

const initialState: CustomerState = {
  customers: [],
  currentCustomer: null,
  total: 0,
  totalPages: 1,
  currentPage: 1,
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

const errorMessage = (error: unknown) => {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err.response?.data?.message || err.message || 'Request failed';
};

export const getCustomers = createAsyncThunk(
  'customers/getAll',
  async ({ page, search, limit }: { page: number; search: string; limit: number }, thunkAPI) => {
    try {
      return await customerService.getCustomers(page, search, limit);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

export const getCustomer = createAsyncThunk('customers/getOne', async (id: string, thunkAPI) => {
  try {
    return await customerService.getCustomer(id);
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

export const createCustomer = createAsyncThunk(
  'customers/create',
  async (customerData: Partial<Customer>, thunkAPI) => {
    try {
      return await customerService.createCustomer(customerData);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

export const updateCustomer = createAsyncThunk(
  'customers/update',
  async ({ id, data }: { id: string; data: Partial<Customer> }, thunkAPI) => {
    try {
      return await customerService.updateCustomer(id, data);
    } catch (error) {
      return thunkAPI.rejectWithValue(errorMessage(error));
    }
  }
);

export const removeCustomer = createAsyncThunk('customers/delete', async (id: string, thunkAPI) => {
  try {
    await customerService.deleteCustomer(id);
    return id;
  } catch (error) {
    return thunkAPI.rejectWithValue(errorMessage(error));
  }
});

const customerSlice = createSlice({
  name: 'customers',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
    clearCurrent: (state) => {
      state.currentCustomer = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCustomers.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(getCustomers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.customers = action.payload.customers;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.currentPage = Number(action.payload.currentPage);
      })
      .addCase(getCustomers.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(getCustomer.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCustomer.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentCustomer = action.payload;
      })
      .addCase(getCustomer.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(createCustomer.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.customers.unshift(action.payload);
      })
      .addCase(createCustomer.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(updateCustomer.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentCustomer = action.payload;
      })
      .addCase(updateCustomer.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload as string;
      })
      .addCase(removeCustomer.fulfilled, (state, action) => {
        state.customers = state.customers.filter((customer) => customer._id !== action.payload);
        state.isSuccess = true;
      })
      .addCase(removeCustomer.rejected, (state, action) => {
        state.isError = true;
        state.message = action.payload as string;
      });
  },
});

export const { reset, clearCurrent } = customerSlice.actions;
export default customerSlice.reducer;
