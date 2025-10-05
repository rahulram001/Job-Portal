import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { jobService } from '../services/jobService';

export const postJob = createAsyncThunk(
  'jobs/postJob',
  async (jobData, { rejectWithValue }) => {
    try {
      const response = await jobService.createJob(jobData);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await jobService.getAllJobs();
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const jobSlice = createSlice({
  name: 'jobs',
  initialState: {
    jobs: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(postJob.pending, state => { state.loading = true; state.error = null; })
      .addCase(postJob.fulfilled, (state, action) => { state.loading = false; state.jobs.push(action.payload); })
      .addCase(postJob.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchJobs.pending, state => { state.loading = true; state.error = null; })
      .addCase(fetchJobs.fulfilled, (state, action) => { state.loading = false; state.jobs = action.payload; })
      .addCase(fetchJobs.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export default jobSlice.reducer;
