import { configureStore } from '@reduxjs/toolkit';
import userReducer from './userSlice';
import jobReducer from './jobSlice';
import applicationReducer from './applicationSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    jobs: jobReducer,
    applications: applicationReducer
  }
});
