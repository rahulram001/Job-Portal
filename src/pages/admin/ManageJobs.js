import React, { useState, useEffect } from "react";
import { jobService } from "../../services/jobService";
import "../../styles/pages.css";

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJobs, setSelectedJobs] = useState([]);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [jobs, filter, searchTerm]);

  const loadJobs = async () => {
    try {
      const allJobs = await jobService.getAllJobsForAdmin();
      setJobs(allJobs);
    } catch (error) {
      console.error("Error loading jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...jobs];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.employerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filter !== "all") {
      filtered = filtered.filter((job) => job.status === filter);
    }

    setFilteredJobs(filtered);
  };

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      await jobService.updateJobStatus(jobId, newStatus);
      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId ? { ...job, status: newStatus } : job
        )
      );
      alert(`Job status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating job status:", error);
      alert("Failed to update job status");
    }
  };

  const handleApproveJob = async (jobId) => {
    try {
      await jobService.approveJob(jobId);
      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId ? { ...job, status: "active", approved: true } : job
        )
      );
      alert("Job approved successfully");
    } catch (error) {
      console.error("Error approving job:", error);
      alert("Failed to approve job");
    }
  };

  const handleRejectJob = async (jobId) => {
    if (window.confirm("Are you sure you want to reject this job posting?")) {
      try {
        await jobService.rejectJob(jobId);
        setJobs((prev) =>
          prev.map((job) =>
            job.id === jobId ? { ...job, status: "rejected" } : job
          )
        );
        alert("Job rejected successfully");
      } catch (error) {
        console.error("Error rejecting job:", error);
        alert("Failed to reject job");
      }
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm("Are you sure you want to delete this job posting?")) {
      try {
        await jobService.deleteJob(jobId);
        setJobs((prev) => prev.filter((job) => job.id !== jobId));
        alert("Job deleted successfully");
      } catch (error) {
        console.error("Error deleting job:", error);
        alert("Failed to delete job");
      }
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedJobs.length === 0) {
      alert("Please select jobs first");
      return;
    }

    if (
      window.confirm(
        `Are you sure you want to ${action} ${selectedJobs.length} job(s)?`
      )
    ) {
      try {
        await jobService.bulkUpdateJobs(selectedJobs, action);
        setSelectedJobs([]);
        loadJobs(); // Reload jobs
        alert(`Bulk ${action} completed successfully`);
      } catch (error) {
        console.error(`Error performing bulk ${action}:`, error);
        alert(`Failed to ${action} jobs`);
      }
    }
  };

  const handleSelectJob = (jobId) => {
    setSelectedJobs((prev) =>
      prev.includes(jobId)
        ? prev.filter((id) => id !== jobId)
        : [...prev, jobId]
    );
  };

  const handleSelectAll = () => {
    if (selectedJobs.length === filteredJobs.length) {
      setSelectedJobs([]);
    } else {
      setSelectedJobs(filteredJobs.map((job) => job.id));
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "active":
        return "status-active";
      case "paused":
        return "status-paused";
      case "closed":
        return "status-closed";
      case "pending":
        return "status-pending";
      case "rejected":
        return "status-rejected";
      default:
        return "status-default";
    }
  };

  if (loading) {
    return <div className="loading">Loading jobs...</div>;
  }

  return (
    <div className="admin-manage-jobs-page">
      <div className="container">
        <div className="page-header">
          <h1>Manage Jobs</h1>
          <p>Review and moderate job postings</p>
        </div>

        {/* Filters and Search */}
        <div className="jobs-filters">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search jobs by title, company, or employer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All ({jobs.length})
            </button>
            <button
              className={`filter-tab ${filter === "pending" ? "active" : ""}`}
              onClick={() => setFilter("pending")}
            >
              Pending ({jobs.filter((job) => job.status === "pending").length})
            </button>
            <button
              className={`filter-tab ${filter === "active" ? "active" : ""}`}
              onClick={() => setFilter("active")}
            >
              Active ({jobs.filter((job) => job.status === "active").length})
            </button>
            <button
              className={`filter-tab ${filter === "paused" ? "active" : ""}`}
              onClick={() => setFilter("paused")}
            >
              Paused ({jobs.filter((job) => job.status === "paused").length})
            </button>
            <button
              className={`filter-tab ${filter === "closed" ? "active" : ""}`}
              onClick={() => setFilter("closed")}
            >
              Closed ({jobs.filter((job) => job.status === "closed").length})
            </button>
            <button
              className={`filter-tab ${filter === "rejected" ? "active" : ""}`}
              onClick={() => setFilter("rejected")}
            >
              Rejected ({jobs.filter((job) => job.status === "rejected").length}
              )
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedJobs.length > 0 && (
          <div className="bulk-actions">
            <span>{selectedJobs.length} job(s) selected</span>
            <div className="bulk-buttons">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleBulkAction("approve")}
              >
                Approve
              </button>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleBulkAction("reject")}
              >
                Reject
              </button>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleBulkAction("activate")}
              >
                Activate
              </button>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleBulkAction("pause")}
              >
                Pause
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleBulkAction("delete")}
              >
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Jobs Table */}
        <div className="jobs-table-container">
          {filteredJobs.length === 0 ? (
            <div className="no-jobs">
              <h3>No jobs found</h3>
              <p>No jobs match your search criteria.</p>
            </div>
          ) : (
            <table className="jobs-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={
                        selectedJobs.length === filteredJobs.length &&
                        filteredJobs.length > 0
                      }
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>Job Details</th>
                  <th>Employer</th>
                  <th>Applications</th>
                  <th>Status</th>
                  <th>Posted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedJobs.includes(job.id)}
                        onChange={() => handleSelectJob(job.id)}
                      />
                    </td>
                    <td>
                      <div className="job-details">
                        <h4>{job.title}</h4>
                        <p>
                          {job.company} • {job.location}
                        </p>
                        <span className="job-type">{job.type}</span>
                        <span className="job-salary">{job.salary}</span>
                      </div>
                    </td>
                    <td>
                      <div className="employer-info">
                        <h5>{job.employerName}</h5>
                        <p>{job.employerEmail}</p>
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
                        onChange={(e) =>
                          handleStatusChange(job.id, e.target.value)
                        }
                        className={`status-select ${getStatusColor(
                          job.status
                        )}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="closed">Closed</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td>{job.postedDate}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn btn-outline btn-sm">View</button>
                        {job.status === "pending" && (
                          <>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => handleApproveJob(job.id)}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleRejectJob(job.id)}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteJob(job.id)}
                        >
                          Delete
                        </button>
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
              <h3>Pending Review</h3>
              <span className="summary-number">
                {jobs.filter((job) => job.status === "pending").length}
              </span>
            </div>
            <div className="summary-card">
              <h3>Active Jobs</h3>
              <span className="summary-number">
                {jobs.filter((job) => job.status === "active").length}
              </span>
            </div>
            <div className="summary-card">
              <h3>Total Applications</h3>
              <span className="summary-number">
                {jobs.reduce((sum, job) => sum + job.applicationCount, 0)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageJobs;
