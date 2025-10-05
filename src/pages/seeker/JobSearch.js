import React, { useState, useEffect } from 'react';
import JobCard from '../../components/JobCard';
import { jobService } from '../../services/jobService';
import '../../styles/pages.css';

const JobSearch = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    type: '',
    experience: '',
    salary: ''
  });
  const [sortBy, setSortBy] = useState('relevance');
  const [notification, setNotification] = useState("");
  const [showTick, setShowTick] = useState(false);
  const [expandedJobId, setExpandedJobId] = useState(null);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [jobs, filters, sortBy]);

  const loadJobs = async () => {
    try {
      let allJobs = await jobService.getAllJobs();
      // Ensure requirements is always an array for JobCard and never null
      allJobs = allJobs.map(job => ({
        ...job,
        requirements: Array.isArray(job.requirements)
          ? job.requirements
          : (typeof job.requirements === 'string'
              ? job.requirements.split('\n').map(r => r.trim()).filter(r => r)
              : []),
        // Defensive: ensure description is never null
        description: job.description || ""
      }));
      setJobs(allJobs);
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...jobs];

    // Apply keyword filter
    if (filters.keyword) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.company.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.description.toLowerCase().includes(filters.keyword.toLowerCase())
      );
    }

    // Apply location filter
    if (filters.location) {
      filtered = filtered.filter(job =>
        job.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Apply job type filter
    if (filters.type) {
      filtered = filtered.filter(job => job.type === filters.type);
    }

    // Apply experience filter
    if (filters.experience) {
      filtered = filtered.filter(job => job.experience === filters.experience);
    }

    // Apply salary filter
    if (filters.salary) {
      filtered = filtered.filter(job => {
        const jobSalary = parseInt(job.salary.replace(/[^0-9]/g, ''));
        const filterSalary = parseInt(filters.salary);
        return jobSalary >= filterSalary;
      });
    }

    // Apply sorting
    switch (sortBy) {
      case 'date':
        filtered.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
        break;
      case 'salary':
        filtered.sort((a, b) => {
          const salaryA = parseInt(a.salary.replace(/[^0-9]/g, ''));
          const salaryB = parseInt(b.salary.replace(/[^0-9]/g, ''));
          return salaryB - salaryA;
        });
        break;
      case 'company':
        filtered.sort((a, b) => a.company.localeCompare(b.company));
        break;
      default:
        // Keep original order for relevance
        break;
    }

    setFilteredJobs(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      keyword: '',
      location: '',
      type: '',
      experience: '',
      salary: ''
    });
  };

  const handleApply = (job) => {
    setNotification(`You have applied to "${job.title}" at ${job.company}`);
    setShowTick(true);
    setTimeout(() => {
      setNotification("");
      setShowTick(false);
    }, 2000);
  };

  const handleViewDetails = (job) => {
    setExpandedJobId(prev => (prev === job.id ? null : job.id));
  };

  if (loading) {
    return <div className="loading">Loading jobs...</div>;
  }

  return (
    <div className="job-search-page">
      {/* Notification overlay, styled like Home.js */}
      {notification && (
        <div
          className="notification creative-notification"
          style={{
            position: "fixed",
            top: 30,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            color: "#43a047",
            boxShadow: "0 2px 12px rgba(67,160,71,0.15)",
            borderRadius: 12,
            padding: "16px 32px",
            fontWeight: 600,
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            zIndex: 1000,
            transition: "all 0.3s",
          }}
        >
          {showTick && (
            <span className="tick-icon" style={{ marginRight: 12 }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#43a047">
                <circle cx="12" cy="12" r="12" fill="#e0ffe0" />
                <path
                  d="M7 13l3 3 7-7"
                  stroke="#43a047"
                  strokeWidth="2.5"
                  fill="none"
                />
              </svg>
            </span>
          )}
          {notification}
        </div>
      )}

      <div className="container">
        <div className="page-header">
          <h1>Find Your Next Job</h1>
          <p>Discover opportunities that match your skills and interests</p>
        </div>

        <div className="search-content">
          {/* Search Filters */}
          <div className="search-filters">
            <div className="filters-header">
              <h3>Filter Jobs</h3>
              <button className="btn btn-outline btn-sm" onClick={clearFilters}>
                Clear All
              </button>
            </div>

            <div className="filters-grid">
              <div className="filter-group">
                <label htmlFor="keyword">Keywords</label>
                <input
                  type="text"
                  id="keyword"
                  name="keyword"
                  value={filters.keyword}
                  onChange={handleFilterChange}
                  placeholder="Job title, company, or skills"
                />
              </div>

              <div className="filter-group">
                <label htmlFor="location">Location</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={filters.location}
                  onChange={handleFilterChange}
                  placeholder="City, state, or remote"
                />
              </div>

              <div className="filter-group">
                <label htmlFor="type">Job Type</label>
                <select
                  id="type"
                  name="type"
                  value={filters.type}
                  onChange={handleFilterChange}
                >
                  <option value="">All Types</option>
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="experience">Experience</label>
                <select
                  id="experience"
                  name="experience"
                  value={filters.experience}
                  onChange={handleFilterChange}
                >
                  <option value="">All Levels</option>
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior Level</option>
                  <option value="executive">Executive</option>
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="salary">Minimum Salary</label>
                <select
                  id="salary"
                  name="salary"
                  value={filters.salary}
                  onChange={handleFilterChange}
                >
                  <option value="">Any Salary</option>
                  <option value="30000">$30,000+</option>
                  <option value="50000">$50,000+</option>
                  <option value="75000">$75,000+</option>
                  <option value="100000">$100,000+</option>
                  <option value="150000">$150,000+</option>
                </select>
              </div>
            </div>
          </div>

          {/* Job Results */}
          <div className="job-results">
            <div className="results-header">
              <div className="results-info">
                <h3>
                  {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} found
                </h3>
                <p>Showing results for your search criteria</p>
              </div>
              
              <div className="sort-controls">
                <label htmlFor="sortBy">Sort by:</label>
                <select
                  id="sortBy"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="relevance">Relevance</option>
                  <option value="date">Date Posted</option>
                  <option value="salary">Salary</option>
                  <option value="company">Company</option>
                </select>
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="no-results">
                <h4>No jobs found</h4>
                <p>Try adjusting your search criteria or filters</p>
                <button className="btn btn-primary" onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="jobs-list">
                {filteredJobs.map(job => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onApply={handleApply}
                    onViewDetails={() => handleViewDetails(job)}
                    expanded={expandedJobId === job.id}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobSearch;
