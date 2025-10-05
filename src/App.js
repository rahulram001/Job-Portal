import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import { store } from './store';

// Job Seeker Pages
import SeekerRegister from './pages/seeker/Register';
import SeekerLogin from './pages/seeker/Login';
import SeekerProfile from './pages/seeker/Profile';
import JobSearch from './pages/seeker/JobSearch';
import Applications from './pages/seeker/Applications';

// Employer Pages
import EmployerDashboard from './pages/employer/Dashboard';
import PostJob from './pages/employer/PostJob';
import ManageJobs from './pages/employer/ManageJobs';
import CandidateApplications from './pages/employer/CandidateApplications';
import EmployerLogin from './pages/employer/Login';
import EmployerRegister from './pages/employer/Register';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import AdminManageJobs from './pages/admin/ManageJobs';
import AdminLogin from './pages/admin/AdminLogin';

// Define ProtectedRoute inside this file
function ProtectedRoute({ children, allowedRoles }) {
  const user = JSON.parse(localStorage.getItem('user'));
  const userRole = user?.role;
  const location = useLocation();

  // Allow login/register for all roles
  if (
    location.pathname === '/employer/login' ||
    location.pathname === '/employer/register' ||
    location.pathname === '/seeker/login' ||
    location.pathname === '/seeker/register' ||
    location.pathname === '/admin/login'
  ) {
    return children;
  }

  // If not logged in, restrict all except public/login/register
  if (!userRole) {
    return <Navigate to="/" replace />;
  }

  // Restrict: only allow /seeker/* for seeker, /employer/* for employer, /admin/* for admin
  if (
    (userRole === 'seeker' && location.pathname.startsWith('/seeker/')) ||
    (userRole === 'employer' && location.pathname.startsWith('/employer/')) ||
    (userRole === 'admin' && location.pathname.startsWith('/admin/'))
  ) {
    return children;
  }

  // If trying to access a page for another role, redirect to that role's main page
  if (userRole === 'seeker') {
    return <Navigate to="/seeker/profile" replace />;
  }
  if (userRole === 'employer') {
    return <Navigate to="/employer/dashboard" replace />;
  }
  if (userRole === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Navigate to="/" replace />;
}

function App() {
  return (
    <Provider store={store}>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            
            {/* Job Seeker Routes */}
            <Route path="/seeker/register" element={<SeekerRegister />} />
            <Route path="/seeker/login" element={<SeekerLogin />} />
            <Route path="/seeker/profile" element={<SeekerProfile />} />
            <Route path="/seeker/jobs" element={<JobSearch />} />
            <Route path="/seeker/applications" element={<Applications />} />
            
            {/* Employer Routes */}
            <Route path="/employer/dashboard" element={<EmployerDashboard />} />
            <Route path="/employer/post-job" element={<PostJob />} />
            <Route path="/employer/manage-jobs" element={<ManageJobs />} />
            <Route path="/employer/applications" element={<CandidateApplications />} />
            <Route path="/employer/login" element={<EmployerLogin />} />
            <Route path="/employer/register" element={<EmployerRegister />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                  <AdminDashboard />
           
              }
            />
            <Route
              path="/admin/users"
              element={
                  <ManageUsers />
              }
            />
            <Route
              path="/admin/jobs"
              element={
                  <AdminManageJobs />
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Provider>
  );
}

export default App;
