import React, { useState, useEffect } from 'react';
import { userService, jobService, applicationService } from '../../services/applicationService';
import '../../styles/pages.css';

const Reports = () => {
  const [reports, setReports] = useState({
    userStats: {},
    jobStats: {},
    applicationStats: {},
    systemStats: {}
  });
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30days');
  const [selectedReport, setSelectedReport] = useState('overview');

  useEffect(() => {
    loadReports();
  }, [selectedPeriod]);

  const loadReports = async () => {
    try {
      const [userStats, jobStats, applicationStats, systemStats] = await Promise.all([
        userService.getUserStats(selectedPeriod),
        jobService.getJobStats(selectedPeriod),
        applicationService.getApplicationStats(selectedPeriod),
        userService.getSystemStats(selectedPeriod)
      ]);

      setReports({
        userStats,
        jobStats,
        applicationStats,
        systemStats
      });
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };

  const formatPercentage = (num) => {
    return `${(num * 100).toFixed(1)}%`;
  };

  if (loading) {
    return <div className="loading">Loading reports...</div>;
  }

  return (
    <div className="reports-page">
      <div className="container">
        <div className="page-header">
          <h1>System Reports</h1>
          <p>Analytics and insights for the job portal</p>
        </div>

        {/* Report Controls */}
        <div className="report-controls">
          <div className="period-selector">
            <label htmlFor="period">Time Period:</label>
            <select
              id="period"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
              <option value="1year">Last Year</option>
              <option value="all">All Time</option>
            </select>
          </div>

          <div className="report-type">
            <label htmlFor="reportType">Report Type:</label>
            <select
              id="reportType"
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
            >
              <option value="overview">Overview</option>
              <option value="users">User Analytics</option>
              <option value="jobs">Job Analytics</option>
              <option value="applications">Application Analytics</option>
              <option value="system">System Performance</option>
            </select>
          </div>

          <button className="btn btn-primary" onClick={loadReports}>
            Refresh Data
          </button>
        </div>

        {/* Overview Report */}
        {selectedReport === 'overview' && (
          <div className="report-section">
            <h2>Overview Dashboard</h2>
            
            <div className="overview-stats">
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-content">
                  <h3>{formatNumber(reports.userStats.totalUsers)}</h3>
                  <p>Total Users</p>
                  <span className="stat-change positive">
                    +{formatNumber(reports.userStats.newUsers)} this period
                  </span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">💼</div>
                <div className="stat-content">
                  <h3>{formatNumber(reports.jobStats.totalJobs)}</h3>
                  <p>Total Jobs</p>
                  <span className="stat-change positive">
                    +{formatNumber(reports.jobStats.newJobs)} this period
                  </span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-content">
                  <h3>{formatNumber(reports.applicationStats.totalApplications)}</h3>
                  <p>Total Applications</p>
                  <span className="stat-change positive">
                    +{formatNumber(reports.applicationStats.newApplications)} this period
                  </span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                  <h3>{formatPercentage(reports.applicationStats.conversionRate)}</h3>
                  <p>Application Rate</p>
                  <span className="stat-change neutral">
                    {reports.applicationStats.conversionRate > 0.1 ? 'Good' : 'Needs Improvement'}
                  </span>
                </div>
              </div>
            </div>

            <div className="charts-grid">
              <div className="chart-card">
                <h3>User Growth</h3>
                <div className="chart-placeholder">
                  <p>📈 User registration trend over time</p>
                  <p>Peak: {reports.userStats.peakDay} with {formatNumber(reports.userStats.peakUsers)} users</p>
                </div>
              </div>

              <div className="chart-card">
                <h3>Job Postings</h3>
                <div className="chart-placeholder">
                  <p>📊 Job posting activity</p>
                  <p>Most active: {reports.jobStats.mostActiveDay}</p>
                </div>
              </div>

              <div className="chart-card">
                <h3>Application Trends</h3>
                <div className="chart-placeholder">
                  <p>📈 Application submission trends</p>
                  <p>Avg. applications per job: {reports.applicationStats.avgApplicationsPerJob}</p>
                </div>
              </div>

              <div className="chart-card">
                <h3>Top Industries</h3>
                <div className="chart-placeholder">
                  <p>🏢 Most popular job categories</p>
                  <ul>
                    {reports.jobStats.topIndustries?.map((industry, index) => (
                      <li key={index}>{industry.name}: {industry.count} jobs</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* User Analytics */}
        {selectedReport === 'users' && (
          <div className="report-section">
            <h2>User Analytics</h2>
            
            <div className="user-stats-grid">
              <div className="stat-card">
                <h3>User Breakdown</h3>
                <div className="stat-details">
                  <div className="stat-row">
                    <span>Job Seekers:</span>
                    <span>{formatNumber(reports.userStats.seekers)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Employers:</span>
                    <span>{formatNumber(reports.userStats.employers)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Admins:</span>
                    <span>{formatNumber(reports.userStats.admins)}</span>
                  </div>
                </div>
              </div>

              <div className="stat-card">
                <h3>User Activity</h3>
                <div className="stat-details">
                  <div className="stat-row">
                    <span>Active Users:</span>
                    <span>{formatNumber(reports.userStats.activeUsers)}</span>
                  </div>
                  <div className="stat-row">
                    <span>New Registrations:</span>
                    <span>{formatNumber(reports.userStats.newUsers)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Retention Rate:</span>
                    <span>{formatPercentage(reports.userStats.retentionRate)}</span>
                  </div>
                </div>
              </div>

              <div className="stat-card">
                <h3>Geographic Distribution</h3>
                <div className="stat-details">
                  {reports.userStats.topLocations?.map((location, index) => (
                    <div key={index} className="stat-row">
                      <span>{location.name}:</span>
                      <span>{formatNumber(location.count)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Job Analytics */}
        {selectedReport === 'jobs' && (
          <div className="report-section">
            <h2>Job Analytics</h2>
            
            <div className="job-stats-grid">
              <div className="stat-card">
                <h3>Job Status Distribution</h3>
                <div className="stat-details">
                  <div className="stat-row">
                    <span>Active Jobs:</span>
                    <span>{formatNumber(reports.jobStats.activeJobs)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Paused Jobs:</span>
                    <span>{formatNumber(reports.jobStats.pausedJobs)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Closed Jobs:</span>
                    <span>{formatNumber(reports.jobStats.closedJobs)}</span>
                  </div>
                </div>
              </div>

              <div className="stat-card">
                <h3>Job Performance</h3>
                <div className="stat-details">
                  <div className="stat-row">
                    <span>Avg. Applications/Job:</span>
                    <span>{reports.jobStats.avgApplicationsPerJob}</span>
                  </div>
                  <div className="stat-row">
                    <span>Most Popular Job Type:</span>
                    <span>{reports.jobStats.popularJobType}</span>
                  </div>
                  <div className="stat-row">
                    <span>Avg. Time to Fill:</span>
                    <span>{reports.jobStats.avgTimeToFill} days</span>
                  </div>
                </div>
              </div>

              <div className="stat-card">
                <h3>Top Companies</h3>
                <div className="stat-details">
                  {reports.jobStats.topCompanies?.map((company, index) => (
                    <div key={index} className="stat-row">
                      <span>{company.name}:</span>
                      <span>{company.jobCount} jobs</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Application Analytics */}
        {selectedReport === 'applications' && (
          <div className="report-section">
            <h2>Application Analytics</h2>
            
            <div className="application-stats-grid">
              <div className="stat-card">
                <h3>Application Status</h3>
                <div className="stat-details">
                  <div className="stat-row">
                    <span>Applied:</span>
                    <span>{formatNumber(reports.applicationStats.applied)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Under Review:</span>
                    <span>{formatNumber(reports.applicationStats.underReview)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Interview:</span>
                    <span>{formatNumber(reports.applicationStats.interview)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Accepted:</span>
                    <span>{formatNumber(reports.applicationStats.accepted)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Rejected:</span>
                    <span>{formatNumber(reports.applicationStats.rejected)}</span>
                  </div>
                </div>
              </div>

              <div className="stat-card">
                <h3>Success Metrics</h3>
                <div className="stat-details">
                  <div className="stat-row">
                    <span>Conversion Rate:</span>
                    <span>{formatPercentage(reports.applicationStats.conversionRate)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Interview Rate:</span>
                    <span>{formatPercentage(reports.applicationStats.interviewRate)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Hire Rate:</span>
                    <span>{formatPercentage(reports.applicationStats.hireRate)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* System Performance */}
        {selectedReport === 'system' && (
          <div className="report-section">
            <h2>System Performance</h2>
            
            <div className="system-stats-grid">
              <div className="stat-card">
                <h3>Performance Metrics</h3>
                <div className="stat-details">
                  <div className="stat-row">
                    <span>Avg. Response Time:</span>
                    <span>{reports.systemStats.avgResponseTime}ms</span>
                  </div>
                  <div className="stat-row">
                    <span>Uptime:</span>
                    <span>{formatPercentage(reports.systemStats.uptime)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Error Rate:</span>
                    <span>{formatPercentage(reports.systemStats.errorRate)}</span>
                  </div>
                </div>
              </div>

              <div className="stat-card">
                <h3>Database Stats</h3>
                <div className="stat-details">
                  <div className="stat-row">
                    <span>Total Records:</span>
                    <span>{formatNumber(reports.systemStats.totalRecords)}</span>
                  </div>
                  <div className="stat-row">
                    <span>Database Size:</span>
                    <span>{reports.systemStats.databaseSize}</span>
                  </div>
                  <div className="stat-row">
                    <span>Query Performance:</span>
                    <span>{reports.systemStats.queryPerformance}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Export Options */}
        <div className="export-section">
          <h3>Export Reports</h3>
          <div className="export-buttons">
            <button className="btn btn-outline">
              Export as PDF
            </button>
            <button className="btn btn-outline">
              Export as Excel
            </button>
            <button className="btn btn-outline">
              Export as CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
