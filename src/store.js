// This is the main Redux store file. You should use Redux for:
// 1. Global state management (applications, jobs, users, notifications, auth, etc.)
// 2. Any data that is shared across multiple components/pages
// 3. Async data fetching (API calls) via Redux Thunk or Redux Toolkit

import { configureStore } from '@reduxjs/toolkit';
// import your slices here
// import applicationsReducer from './features/applications/applicationsSlice';
// import jobsReducer from './features/jobs/jobsSlice';
// import userReducer from './features/user/userSlice';
// import notificationReducer from './features/notification/notificationSlice';

const store = configureStore({
  reducer: {
    // applications: applicationsReducer,
    // jobs: jobsReducer,
    // user: userReducer,
    // notification: notificationReducer,
    // ...add more slices as needed
  }
});

export default store;
