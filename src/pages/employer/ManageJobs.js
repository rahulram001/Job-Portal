import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import '../../styles/pages.css';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editJobId, setEditJobId] = useState(null);
  const [editJobData, setEditJobData] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [jobs, filter, searchTerm]);

  const loadJobs = async () => {
    try {
      // Fetch all jobs from backend
      const allJobs = await jobService.getAllJobs();
      setJobs(allJobs);
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...jobs];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(job => job.status === filter);
    }

    setFilteredJobs(filtered);
  };

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      await jobService.updateJobStatus(jobId, newStatus);
      setJobs(prev => 
        prev.map(job => 
          job.id === jobId ? { ...job, status: newStatus } : job
        )
      );
      // Optionally, show a notification here if you want
    } catch (error) {
      console.error('Error updating job status:', error);
      // Optionally, show an error notification here
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      try {
        await jobService.deleteJob(jobId);
        setJobs(prev => prev.filter(job => job.id !== jobId));
        // Optionally, show a notification here if you want
      } catch (error) {
        console.error('Error deleting job:', error);
        // Optionally, show an error notification here
      }
    }
  };

  const handleEditClick = (job) => {
    setEditJobId(job.id);
    setEditJobData({
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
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
      setJobs(prev =>
        prev.map(job =>
          job.id === jobId ? { ...job, ...editJobData } : job
        )
      );
      setEditJobId(null);
      setEditJobData({});
    } catch (error) {
      console.error('Error updating job:', error);
      // Optionally, show an error notification here
    }
  };

  const handleEditCancel = () => {
    setEditJobId(null);
    setEditJobData({});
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
      default:
        return 'status-default';
    }
  };

  if (loading) {
    return <div className="loading">Loading jobs...</div>;
  }

  return (
    <div className="manage-jobs-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <h1>Manage Jobs</h1>
            <p>View and manage your job postings</p>
          </div>
          <Link to="/employer/post-job" className="btn btn-primary">
            Post New Job
          </Link>
        </div>

        {/* Filters and Search */}
        <div className="jobs-filters">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search jobs by title or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="filter-tabs">
            <button 
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({jobs.length})
            </button>
            <button 
              className={`filter-tab ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
            >
              Active ({jobs.filter(job => job.status === 'active').length})
            </button>
            <button 
              className={`filter-tab ${filter === 'paused' ? 'active' : ''}`}
              onClick={() => setFilter('paused')}
            >
              Paused ({jobs.filter(job => job.status === 'paused').length})
            </button>
            <button 
              className={`filter-tab ${filter === 'closed' ? 'active' : ''}`}
              onClick={() => setFilter('closed')}
            >
              Closed ({jobs.filter(job => job.status === 'closed').length})
            </button>
          </div>
        </div>

        {/* Jobs Table */}
        <div className="jobs-table-container">
          {filteredJobs.length === 0 ? (
            <div className="no-jobs">
              <h3>No jobs found</h3>
              <p>
                {filter === 'all' 
                  ? "You haven't posted any jobs yet. Create your first job posting!"
                  : `No jobs with status "${filter}" found.`
                }
              </p>
              {filter === 'all' && (
                <Link to="/employer/post-job" className="btn btn-primary">
                  Post Your First Job
                </Link>
              )}
            </div>
          ) : (
            <table className="jobs-table">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Applications</th>
                  <th>Status</th>
                  <th>Posted Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map(job => (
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
                            <input
                              type="text"
                              name="location"
                              value={editJobData.location}
                              onChange={handleEditChange}
                              style={{ marginBottom: 4, width: "100%" }}
                            />
                            <select
                              name="type"
                              value={editJobData.type}
                              onChange={handleEditChange}
                              style={{ width: "100%" }}
                            >
                              <option value="full-time">Full Time</option>
                              <option value="part-time">Part Time</option>
                              <option value="contract">Contract</option>
                              <option value="internship">Internship</option>
                            </select>
                          </>
                        ) : (
                          <>
                            <h4>{job.title}</h4>
                            <p>{job.company} • {job.location}</p>
                            <span className="job-type">{job.type}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="application-count">
                        <span className="count">{job.applicationCount}</span>
                        <span className="label">applications</span>
                      </div>
                    </td>
                    <td>
                      <select
                        value={job.status}
                        onChange={(e) => handleStatusChange(job.id, e.target.value)}
                        className={`status-select ${getStatusColor(job.status)}`}
                        disabled={editJobId === job.id}
                      >
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="closed">Closed</option>
                      </select>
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
          )}
        </div>

        {/* Job Stats Summary */}
        {jobs.length > 0 && (
          <div className="jobs-summary">
            <div className="summary-card">
              <h3>Total Jobs</h3>
              <span className="summary-number">{jobs.length}</span>
            </div>
            <div className="summary-card">
              <h3>Total Applications</h3>
              <span className="summary-number">
                {jobs.reduce((sum, job) => sum + job.applicationCount, 0)}
              </span>
            </div>
            <div className="summary-card">
              <h3>Active Jobs</h3>
              <span className="summary-number">
                {jobs.filter(job => job.status === 'active').length}
              </span>
            </div>
            <div className="summary-card">
              <h3>Avg. Applications/Job</h3>
              <span className="summary-number">
                {Math.round(jobs.reduce((sum, job) => sum + job.applicationCount, 0) / jobs.length)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageJobs;
