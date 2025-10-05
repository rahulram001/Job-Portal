// This is the main Redux store file. You should use Redux for:
// 1. Global state management (applications, jobs, users, notifications, auth, etc.)
// 2. Any data that is shared across multiple components/pages
// 3. Async data fetching (API calls) via Redux Thunk or Redux Toolkit

import { configureStore, createSlice } from '@reduxjs/toolkit';

// Simple user slice for authentication/session
const userSlice = createSlice({
  name: 'user',
  initialState: {
    user: JSON.parse(localStorage.getItem('user')) || null,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      if (action.payload) {
        localStorage.setItem('user', JSON.stringify(action.payload));
      } else {
        localStorage.removeItem('user');
      }
    },
    logout(state) {
      state.user = null;
      localStorage.removeItem('user');
    },
  },
});

export const { setUser, logout } = userSlice.actions;

export const store = configureStore({
  reducer: {
    user: userSlice.reducer,
    // add more slices here if needed
  },
});
export default store;
