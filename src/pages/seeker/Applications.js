import React, { useState, useEffect } from 'react';
import { applicationService } from '../../services/applicationService';
import '../../styles/pages.css';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      // Load applications from backend API
      const user = JSON.parse(localStorage.getItem('user'));
      const userId = user?.id;
      if (!userId) {
        alert('User not logged in');
        setLoading(false);
        return;
      }
      const userApplications = await applicationService.getUserApplications();
      // Remove duplicate applications for the same jobId (keep the latest by id)
      const uniqueMap = {};
      userApplications.forEach(app => {
        if (!uniqueMap[app.jobId] || app.id > uniqueMap[app.jobId].id) {
          uniqueMap[app.jobId] = app;
        }
      });
      setApplications(Object.values(uniqueMap));
    } catch (error) {
      console.error('Error loading applications:', error);
      alert('Failed to load applications from backend.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return 'status-applied';
      case 'under_review':
        return 'status-review';
      case 'interview':
        return 'status-interview';
      case 'accepted':
        return 'status-accepted';
      case 'rejected':
        return 'status-rejected';
      default:
        return 'status-default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return '📝';
      case 'under_review':
        return '👀';
      case 'interview':
        return '🤝';
      case 'accepted':
        return '✅';
      case 'rejected':
        return '❌';
      default:
        return '📋';
    }
  };

  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true;
    return app.status.toLowerCase() === filter;
  });

  const handleWithdrawApplication = async (applicationId) => {
    if (window.confirm('Are you sure you want to withdraw this application?')) {
      try {
        await applicationService.withdrawApplication(applicationId);
        setApplications(prev => 
          prev.filter(app => app.id !== applicationId)
        );
        alert('Application withdrawn successfully');
      } catch (error) {
        console.error('Error withdrawing application:', error);
        alert('Failed to withdraw application');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading applications...</div>;
  }

  return (
    <div className="applications-page">
      <div className="container">
        <div className="page-header">
          <h1>My Applications</h1>
          <p>Track the status of your job applications</p>
        </div>

        <div className="applications-content">
          {/* Filter Tabs */}
          <div className="applications-filters">
            <div className="filter-tabs">
              <button 
                className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All ({applications.length})
              </button>
              <button 
                className={`filter-tab ${filter === 'applied' ? 'active' : ''}`}
                onClick={() => setFilter('applied')}
              >
                Applied ({applications.filter(app => app.status === 'applied').length})
              </button>
              <button 
                className={`filter-tab ${filter === 'under_review' ? 'active' : ''}`}
                onClick={() => setFilter('under_review')}
              >
                Under Review ({applications.filter(app => app.status === 'under_review').length})
              </button>
              <button 
                className={`filter-tab ${filter === 'interview' ? 'active' : ''}`}
                onClick={() => setFilter('interview')}
              >
                Interview ({applications.filter(app => app.status === 'interview').length})
              </button>
              <button 
                className={`filter-tab ${filter === 'accepted' ? 'active' : ''}`}
                onClick={() => setFilter('accepted')}
              >
                Accepted ({applications.filter(app => app.status === 'accepted').length})
              </button>
              <button 
                className={`filter-tab ${filter === 'rejected' ? 'active' : ''}`}
                onClick={() => setFilter('rejected')}
              >
                Rejected ({applications.filter(app => app.status === 'rejected').length})
              </button>
            </div>
          </div>

          {/* Applications List */}
          <div className="applications-list">
            {filteredApplications.length === 0 ? (
              <div className="no-applications">
                <div className="no-applications-content">
                  <h3>No applications found</h3>
                  <p>
                    {filter === 'all' 
                      ? "You haven't applied to any jobs yet. Start your job search today!"
                      : `No applications with status "${filter}" found.`
                    }
                  </p>
                  {filter === 'all' && (
                    <button className="btn btn-primary">
                      Browse Jobs
                    </button>
                  )}
                </div>
              </div>
            ) : (
              filteredApplications.map(application => (
                <div key={application.id} className="application-card">
                  <div className="application-header">
                    <div className="job-info">
                      <h3>{application.jobTitle}</h3>
                      <p className="company">{application.company}</p>
                      <p className="location">{application.location}</p>
                    </div>
                    <div className="application-status">
                      <span className={`status-badge ${getStatusColor(application.status)}`}>
                        {getStatusIcon(application.status)} {application.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="application-details">
                    <div className="detail-row">
                      <span className="detail-label">Applied Date:</span>
                      <span className="detail-value">{application.appliedDate}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Salary:</span>
                      <span className="detail-value">{application.salary}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Job Type:</span>
                      <span className="detail-value">{application.jobType}</span>
                    </div>
                    {application.notes && (
                      <div className="detail-row">
                        <span className="detail-label">Notes:</span>
                        <span className="detail-value">{application.notes}</span>
                      </div>
                    )}
                  </div>

                  <div className="application-actions">
                    <button className="btn btn-outline btn-sm">
                      View Job Details
                    </button>
                    <button className="btn btn-outline btn-sm">
                      View Application
                    </button>
                    {application.status === 'applied' && (
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleWithdrawApplication(application.id)}
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Applications;
