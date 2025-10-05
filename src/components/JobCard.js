import React from 'react';
import '../styles/components.css';
import { applicationService } from '../services/applicationService'; // Add this import

const JobCard = ({ job, onApply, onViewDetails, expanded }) => {
  const {
    id,
    title,
    company,
    location,
    salary,
    type,
    postedDate,
    description,
    requirements
  } = job;

  // Defensive: ensure requirements is always an array
  const requirementsArray = Array.isArray(requirements)
    ? requirements
    : (typeof requirements === 'string'
        ? requirements.split('\n').map(r => r.trim()).filter(r => r)
        : []);

  const handleApply = async () => {
    try {
      // Get logged-in user from localStorage
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user || !user.id) {
        alert('Please login to apply for jobs.');
        return;
      }
      // Use applicationService to send application via axios to backend
      await applicationService.applyForJob(job.id, {
        seekerId: user.id,
        status: 'APPLIED'
      });
      if (onApply) onApply(job); // Notify parent for UI feedback
    } catch (error) {
      alert('Failed to apply for job.');
      console.error(error);
    }
  };

  return (
    <div className="job-card">
      <div className="job-card-header">
        <h3 className="job-title">{title}</h3>
        <span className="job-type">{type}</span>
      </div>
      
      <div className="job-card-body">
        <div className="job-company">
          <h4>{company}</h4>
          <span className="job-location">{location}</span>
        </div>
        
        <div className="job-salary">
          <span className="salary-amount">{salary}</span>
        </div>
        
        <p className="job-description">
          {expanded
            ? job.description
            : (job.description.length > 150 
                ? `${job.description.substring(0, 150)}...` 
                : job.description)
          }
        </p>
        
        <div className="job-requirements">
          <h5>Requirements:</h5>
          <ul>
            {expanded
              ? requirementsArray.map((req, index) => (
                  <li key={index}>{req}</li>
                ))
              : (
                <>
                  {requirementsArray.slice(0, 3).map((req, index) => (
                    <li key={index}>{req}</li>
                  ))}
                  {requirementsArray.length > 3 && (
                    <li>+{requirementsArray.length - 3} more...</li>
                  )}
                </>
              )
            }
          </ul>
        </div>
        
        <div className="job-meta">
          <span className="posted-date">Posted {postedDate}</span>
        </div>
      </div>
      
      <div className="job-card-footer">
        <button 
          className="btn btn-outline"
          onClick={onViewDetails}
        >
          {expanded ? "Hide Details" : "View Details"}
        </button>
        <button 
          className="btn btn-primary"
          onClick={handleApply}
        >
          Apply Now
        </button>
      </div>
    </div>
  );
};

export default JobCard;
