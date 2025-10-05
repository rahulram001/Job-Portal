import React, { useState, useEffect } from 'react';
import { applicationService } from '../../services/applicationService';
import jobService from '../../services/jobService';
import { useNavigate } from 'react-router-dom';
import '../../styles/pages.css';

const EmployerDashboard = () => {
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    newApplications: 0
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editJobId, setEditJobId] = useState(null);
  const [editJobData, setEditJobData] = useState({});
  const [reviewAppId, setReviewAppId] = useState(null);
  const [reviewAppStatus, setReviewAppStatus] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Get logged-in user for employerId
      const user = JSON.parse(localStorage.getItem('user'));
      const employerId = user?.id;

      // Load dashboard statistics
      const dashboardStats = await jobService.getDashboardStats();
      setStats(dashboardStats);

      // Get jobs and applications for this employer using employerId
      const jobs = await jobService.getEmployerJobs(employerId);
      setRecentJobs(jobs.slice(0, 5));

      // Fetch all applications and show the most recent 5 (sorted by id descending as a proxy for recency)
      let applications = await applicationService.getEmployerApplications(employerId);
      applications = applications
        .sort((a, b) => (b.id || 0) - (a.id || 0))
        .slice(0, 5);
      setRecentApplications(applications);
    } catch (error) {
    
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    if (!status) return 'status-default';
    switch (status.toLowerCase()) {
      case 'active':
        return 'status-active';
      case 'paused':
        return 'status-paused';
      case 'closed':
        return 'status-closed';
      case 'applied':
        return 'status-applied';
      case 'accepted':
        return 'status-accepted';
      case 'rejected':
        return 'status-rejected';
      case 'pending':
        return 'status-pending';
      default:
        return 'status-default';
    }
  };

  const handleEditClick = (job) => {
    setEditJobId(job.id);
    setEditJobData({
      title: job.title,
      company: job.company,
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditJobData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditSave = async (jobId) => {
    try {
      await jobService.updateJob(jobId, editJobData);
      setRecentJobs(prev =>
        prev.map(job =>
          job.id === jobId ? { ...job, ...editJobData } : job
        )
      );
      setEditJobId(null);
      setEditJobData({});
    } catch (error) {
      console.error('Error updating job:', error);
    }
  };

  const handleEditCancel = () => {
    setEditJobId(null);
    setEditJobData({});
  };

  const handleReviewClick = (application) => {
    setReviewAppId(application.id);
    setReviewAppStatus(application.status);
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await applicationService.updateApplicationStatus(applicationId, newStatus);
      setRecentApplications(prev =>
        prev.map(app =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      );
      setReviewAppId(null);
      setReviewAppStatus("");
    } catch (error) {
      console.error('Error updating application status:', error);
    }
  };

  const handleReviewCancel = () => {
    setReviewAppId(null);
    setReviewAppStatus("");
  };

  // Add delete logic for recent jobs
  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      try {
        await jobService.deleteJob(jobId);
        setRecentJobs(prev => prev.filter(job => job.id !== jobId));
        // Optionally, show a notification here if you want
      } catch (error) {
        console.error('Error deleting job:', error);
        // Optionally, show an error notification here
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="employer-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Employer Dashboard</h1>
          <p>Manage your job postings and track applications</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{stats.totalJobs}</h3>
              <p>Total Jobs</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.activeJobs}</h3>
              <p>Active Jobs</p>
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
            <div className="stat-icon">🆕</div>
            <div className="stat-content">
              <h3>{stats.newApplications}</h3>
              <p>New Applications</p>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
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
                    <th>Location</th>
                    <th>Type</th>
                    <th>Salary</th>
                    <th>Skills</th>
                    <th>Status</th>
                    <th>Posted Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentJobs.map(job => (
                    <tr key={job.id}>
                      <td>
                        <div className="job-title-cell">
                          {editJobId === job.id ? (
                            <>
                              <input
                                type="text"
                                name="title"
                                value={editJobData.title}
                                onChange={handleEditChange}
                                style={{ marginBottom: 4, width: "100%" }}
                              />
                              <input
                                type="text"
                                name="company"
                                value={editJobData.company}
                                onChange={handleEditChange}
                                style={{ marginBottom: 4, width: "100%" }}
                              />
                            </>
                          ) : (
                            <>
                              <h4>{job.title}</h4>
                              <p>{job.company}</p>
                            </>
                          )}
                        </div>
                      </td>
                      <td>{job.company}</td>
                      <td>{job.location}</td>
                      <td>{job.type}</td>
                      <td>{job.salary || job.salaryRange}</td>
                      <td>{job.skills}</td>
                      <td>
                        <span className={`status-badge ${getStatusColor(job.status)}`}>
                          {job.status}
                        </span>
                      </td>
                      <td>{job.postedDate}</td>
                      <td>
                        <div className="action-buttons">
                          {editJobId === job.id ? (
                            <>
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleEditSave(job.id)}
                              >
                                Save
                              </button>
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={handleEditCancel}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => handleEditClick(job)}
                              >
                                Edit
                              </button>
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteJob(job.id)}
                              >
                                Delete
                              </button>
                            </>
                          )}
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
                      <p>{application.candidatePhone}</p>
                      <p>Experience: {application.experience}</p>
                      <p>Skills: {application.skills}</p>
                      {application.resume && (
                        <p>
                          Resume: <a href={application.resume} target="_blank" rel="noopener noreferrer">View</a>
                        </p>
                      )}
                    </div>
                    <div className="job-info">
                      <h5>{application.jobTitle}</h5>
                      <p>{application.company}</p>
                      <p>Location: {application.location}</p>
                      <p>Type: {application.jobType}</p>
                      <p>Salary: {application.salary}</p>
                    </div>
                  </div>
                  <div className="application-meta">
                    <span className="application-date">{application.appliedDate}</span>
                    <span className={`status-badge ${getStatusColor(application.status)}`}>
                      {application.status}
                    </span>
                  </div>
                  <div className="application-actions">
                    {reviewAppId === application.id ? (
                      <>
                        <div style={{ marginBottom: 8 }}>
                          <label style={{ marginRight: 8 }}>Status:</label>
                          <select
                            value={reviewAppStatus}
                            onChange={e => setReviewAppStatus(e.target.value)}
                          >
                            <option value="pending">Pending</option>
                            <option value="accepted">Accepted</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleStatusChange(application.id, reviewAppStatus)}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={handleReviewCancel}
                          style={{ marginLeft: 8 }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleReviewClick(application)}
                        >
                          Review
                        </button>
                        <button className="btn btn-outline btn-sm">Contact</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="dashboard-section">
            <h2>Quick Actions</h2>
            <div className="quick-actions">
              <button
                className="action-card"
                onClick={() => navigate('/employer/post-job')}
              >
                <div className="action-icon">➕</div>
                <h3>Post New Job</h3>
                <p>Create a new job posting</p>
              </button>
              <button
                className="action-card"
                onClick={() => navigate('/employer/manage-jobs')}
              >
                <div className="action-icon">👥</div>
                <h3>Manage Applications</h3>
                <p>Review and manage applications</p>
              </button>
              <button
                className="action-card"
                onClick={() => navigate('/employer/reports')}
              >
                <div className="action-icon">📊</div>
                <h3>View Analytics</h3>
                <p>Track your job performance</p>
              </button>
              <button className="action-card">
                <div className="action-icon">⚙️</div>
                <h3>Account Settings</h3>
                <p>Manage your company profile</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
