import React, { useState, useEffect } from 'react';
import { userService, jobService, applicationService } from '../../services';
import '../../styles/pages.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalApplications: 0,
    activeUsers: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load admin statistics
      const adminStats = await userService.getAdminStats();
      setStats(adminStats);

      // Load recent data
      const [users, jobs, applications] = await Promise.all([
        userService.getRecentUsers(),
        jobService.getRecentJobs(),
        applicationService.getRecentApplications()
      ]);

      setRecentUsers(users);
      setRecentJobs(jobs);
      setRecentApplications(applications);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'status-active';
      case 'inactive':
        return 'status-inactive';
      case 'pending':
        return 'status-pending';
      case 'approved':
        return 'status-approved';
      case 'rejected':
        return 'status-rejected';
      default:
        return 'status-default';
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Overview of the job portal system</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h3>{stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💼</div>
            <div className="stat-content">
              <h3>{stats.totalJobs}</h3>
              <p>Total Jobs</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <h3>{stats.totalApplications}</h3>
              <p>Total Applications</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.activeUsers}</h3>
              <p>Active Users</p>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          {/* Recent Users */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Users</h2>
              <button className="btn btn-primary btn-sm">View All</button>
            </div>
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map(user => (
                    <tr key={user.id}>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{user.name}</span>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge ${user.role}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusColor(user.status)}`}>
                          {user.status}
                        </span>
                      </td>
                      <td>{user.joinedDate}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn btn-outline btn-sm">View</button>
                          <button className="btn btn-outline btn-sm">Edit</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Jobs */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Job Postings</h2>
              <button className="btn btn-primary btn-sm">View All</button>
            </div>
            <div className="jobs-table">
              <table>
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Applications</th>
                    <th>Status</th>
                    <th>Posted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentJobs.map(job => (
                    <tr key={job.id}>
                      <td>
                        <div className="job-title-cell">
                          <h4>{job.title}</h4>
                          <p>{job.location}</p>
                        </div>
                      </td>
                      <td>{job.company}</td>
                      <td>
                        <span className="application-count">{job.applicationCount}</span>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusColor(job.status)}`}>
                          {job.status}
                        </span>
                      </td>
                      <td>{job.postedDate}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn btn-outline btn-sm">View</button>
                          <button className="btn btn-outline btn-sm">Edit</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Applications */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Applications</h2>
              <button className="btn btn-primary btn-sm">View All</button>
            </div>
            <div className="applications-list">
              {recentApplications.map(application => (
                <div key={application.id} className="application-item">
                  <div className="application-info">
                    <div className="candidate-info">
                      <h4>{application.candidateName}</h4>
                      <p>{application.candidateEmail}</p>
                    </div>
                    <div className="job-info">
                      <h5>{application.jobTitle}</h5>
                      <p>{application.company}</p>
                    </div>
                  </div>
                  <div className="application-meta">
                    <span className="application-date">{application.appliedDate}</span>
                    <span className={`status-badge ${getStatusColor(application.status)}`}>
                      {application.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="dashboard-section">
            <h2>Quick Actions</h2>
            <div className="quick-actions">
              <button className="action-card">
                <div className="action-icon">👥</div>
                <h3>Manage Users</h3>
                <p>View and manage user accounts</p>
              </button>
              <button className="action-card">
                <div className="action-icon">💼</div>
                <h3></h3>
                <p>Review and moderate job postings</p>
              </button>
              <button className="action-card">
                <div className="action-icon">📊</div>
                <h3>View Reports</h3>
                <p>Generate system reports</p>
              </button>
              <button className="action-card">
                <div className="action-icon">⚙️</div>
                <h3>System Settings</h3>
                <p>Configure system parameters</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
