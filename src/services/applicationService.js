import axios from 'axios';
const api = axios.create({
  baseURL: 'http://localhost:8082'
});

// Application Service Functions
export const applicationService = {
  // Get user applications for the logged-in user
  async getUserApplications() {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const candidateId = user?.id;
      if (!candidateId) return [];
      const response = await api.get(`/api/applications/seeker/${candidateId}`);
      // Remove duplicate applications for the same jobId (keep the latest by id)
      const uniqueMap = {};
      response.data.forEach(app => {
        if (!uniqueMap[app.jobId] || app.id > uniqueMap[app.jobId].id) {
          uniqueMap[app.jobId] = app;
        }
      });
      return Object.values(uniqueMap);
    } catch (error) {
      // Show backend error message if available
      if (error.response && error.response.data && error.response.data.error) {
        alert("Failed to load applications: " + error.response.data.error);
      } else if (error.response && error.response.status === 500) {
        alert("Failed to load applications: Internal Server Error. Please check backend logs for details.");
      }
      throw error;
    }
  },

  // Get employer applications
  async getEmployerApplications(employerId) {
    try {
      // Accept employerId as parameter and use it in the endpoint
      if (!employerId) {
        const user = JSON.parse(localStorage.getItem('user'));
        employerId = user?.id;
      }
      if (!employerId) return [];
      const response = await api.get(`/api/applications/employer/${employerId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get recent applications for admin
  async getRecentApplications() {
    try {
      // FIX: use the correct backend endpoint for recent applications
      const response = await api.get('/api/applications');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get employer jobs for applications
  async getEmployerJobs() {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const employerId = user?.id;
      if (!employerId) return [];
      const response = await api.get(`/api/jobs/employer/${employerId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Apply for job
  async applyForJob(jobId, applicationData) {
    try {
      const response = await api.post('/api/applications', {
        jobId,
        seekerId: applicationData.seekerId,
        status: 'APPLIED'
      });
      return response.data;
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        alert("Apply failed: " + error.response.data.error);
      } else if (error.response && error.response.status === 500) {
        alert("Apply failed: Internal Server Error. Please check backend logs for details.");
      }
      throw error;
    }
  },

  // Update application status
  async updateApplicationStatus(applicationId, status) {
    try {
      const response = await api.put(`/api/applications/${applicationId}/status`, { status });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Withdraw application
  async withdrawApplication(applicationId) {
    try {
      const response = await api.delete(`/api/applications/${applicationId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get application statistics
  async getApplicationStats(period = '30days') {
    try {
      const response = await api.get(`/api/applications/stats?period=${period}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get all applications (for admin/employer to view all candidate applications)
  async getAllApplications() {
    try {
      const response = await api.get('/api/applications');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default applicationService;

// In your ManageJobs.js (or wherever getStatusColor is used), update getStatusColor:
function getStatusColor(status) {
  if (!status) return 'status-default';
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
}