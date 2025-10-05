import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { applicationService } from '../services/applicationService';

export const fetchApplications = createAsyncThunk(
  'applications/fetchApplications',
  async (_, { rejectWithValue }) => {
    try {
      const response = await applicationService.getAllApplications();
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const applicationSlice = createSlice({
  name: 'applications',
  initialState: {
    applications: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchApplications.pending, state => { state.loading = true; state.error = null; })
      .addCase(fetchApplications.fulfilled, (state, action) => { state.loading = false; state.applications = action.payload; })
      .addCase(fetchApplications.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export default applicationSlice.reducer;
