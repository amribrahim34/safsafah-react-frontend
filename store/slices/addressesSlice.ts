/**
 * Addresses Slice
 *
 * Redux Toolkit slice for addresses state management.
 * Handles fetching user addresses from the API.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { usersService } from '@/lib/api';
import type { AddressResponse } from '@/types';
import type { AddressInput } from '@/lib/api/services/users.service';

/**
 * Addresses state interface
 */
export interface AddressesState {
  addresses: AddressResponse[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Initial addresses state
 */
const initialState: AddressesState = {
  addresses: [],
  isLoading: false,
  error: null,
};

/**
 * Async thunk for fetching user addresses
 */
export const fetchAddresses = createAsyncThunk<
  AddressResponse[],
  void,
  { rejectValue: string }
>(
  'addresses/fetchAddresses',
  async (_, { rejectWithValue }) => {
    try {
      const addresses = await usersService.getAddresses();
      return addresses;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to fetch addresses'
      );
    }
  }
);

const messageOf = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);

/** Saves a new address. */
export const createAddress = createAsyncThunk<AddressResponse, AddressInput, { rejectValue: string }>(
  'addresses/createAddress',
  async (input, { rejectWithValue }) => {
    try {
      return await usersService.addAddress(input);
    } catch (error) {
      return rejectWithValue(messageOf(error, 'Failed to save address'));
    }
  }
);

/** Changes an address. */
export const editAddress = createAsyncThunk<
  AddressResponse,
  { id: number; changes: Partial<AddressInput> },
  { rejectValue: string }
>('addresses/editAddress', async ({ id, changes }, { rejectWithValue }) => {
  try {
    return await usersService.updateAddress(id, changes);
  } catch (error) {
    return rejectWithValue(messageOf(error, 'Failed to update address'));
  }
});

/** Deletes an address; resolves with its id. */
export const removeAddress = createAsyncThunk<number, number, { rejectValue: string }>(
  'addresses/removeAddress',
  async (id, { rejectWithValue }) => {
    try {
      await usersService.deleteAddress(id);
      return id;
    } catch (error) {
      return rejectWithValue(messageOf(error, 'Failed to delete address'));
    }
  }
);

/**
 * Addresses slice
 */
const addressesSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {
    /**
     * Clear addresses error
     */
    clearError: (state) => {
      state.error = null;
    },
    /**
     * Clear addresses data
     */
    clearAddresses: (state) => {
      state.addresses = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch addresses
      .addCase(fetchAddresses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addresses = action.payload;
        state.error = null;
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to fetch addresses';
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        state.addresses = [action.payload, ...state.addresses];
      })
      .addCase(editAddress.fulfilled, (state, action) => {
        state.addresses = state.addresses.map((a) => (a.id === action.payload.id ? action.payload : a));
      })
      .addCase(removeAddress.fulfilled, (state, action) => {
        state.addresses = state.addresses.filter((a) => a.id !== action.payload);
      });
  },
});

export const { clearError, clearAddresses } = addressesSlice.actions;
export default addressesSlice.reducer;
