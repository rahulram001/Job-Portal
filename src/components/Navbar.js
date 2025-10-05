import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import NotificationBell from './NotificationBell';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store';
import '../styles/components.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const user = useSelector(state => state.user.user);
  const userRole = user?.role;
  const dispatch = useDispatch();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          JobPortal
        </Link>
        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <div className="navbar-nav">
            <Link to="/" className={`nav-link ${isActive('/')}`}>
              Home
            </Link>
            {/* Show only seeker links if seeker, only employer links if employer, only admin links if admin, or all if not logged in */}
            {(!userRole || userRole === 'seeker') && (
              <div className="nav-dropdown">
                <span className="nav-link dropdown-toggle">Job Seeker</span>
                <div className="dropdown-menu">
                  <Link to="/seeker/register" className="dropdown-item">Register</Link>
                  <Link to="/seeker/login" className="dropdown-item">Login</Link>
                  <Link to="/seeker/profile" className="dropdown-item">Profile</Link>
                  <Link to="/seeker/jobs" className="dropdown-item">Find Jobs</Link>
                  <Link to="/seeker/applications" className="dropdown-item">My Applications</Link>
                </div>
              </div>
            )}
            {(!userRole || userRole === 'employer') && (
              <div className="nav-dropdown">
                <span className="nav-link dropdown-toggle">Employer</span>
                <div className="dropdown-menu">
                  <Link to="/employer/register" className="dropdown-item">Register</Link>
                  <Link to="/employer/login" className="dropdown-item">Login</Link>
                  <Link to="/employer/dashboard" className="dropdown-item">Dashboard</Link>
                  <Link to="/employer/post-job" className="dropdown-item">Post Job</Link>
                  <Link to="/employer/manage-jobs" className="dropdown-item">Manage Jobs</Link>
                  <Link to="/employer/applications" className="dropdown-item">Applications</Link>
                </div>
              </div>
            )}
            {(!userRole || userRole === 'admin') && (
              <div className="nav-dropdown">
              <span className="nav-link dropdown-toggle">Admin</span>
              <div className="dropdown-menu">
                <Link to="/admin/login" className="dropdown-item">Login</Link>
                <Link to="/admin/dashboard" className="dropdown-item">Dashboard</Link>
                <Link to="/admin/users" className="dropdown-item">Manage Users</Link>
                <Link to="/admin/jobs" className="dropdown-item">Manage Jobs</Link>
              </div>
            </div>
            )}
          </div>
          <div className="navbar-actions">
            <NotificationBell />
            {user ? (
              <button className="btn btn-outline" onClick={() => dispatch(logout())}>
                Logout
              </button>
            ) : (
              <button className="btn btn-primary">Get Started</button>
            )}
          </div>
        </div>
        <button
          className="navbar-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
