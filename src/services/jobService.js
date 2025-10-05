import axios from 'axios';
const api = axios.create({
  baseURL: 'http://localhost:8082'
});

// Job Service Functions
export const jobService = {
  // Get all jobs from backend
  async getAllJobs() {
    const response = await api.get('/api/jobs');
    return response.data;
  },

  // Get featured jobs for homepage (example: first 3 from backend)
  async getFeaturedJobs() {
    const response = await api.get('/api/jobs');
    return response.data.slice(0, 3);
  },

  // Get jobs by employer (calls backend endpoint)
  async getEmployerJobs(employerId) {
    // Correct API call to backend: /api/jobs/employer/{employerId}
    const response = await api.get(`/api/jobs/employer/${employerId}`);
    return response.data;
  },

  // Get recent jobs for admin (example: first 5 from backend)
  async getRecentJobs() {
    const response = await api.get('/api/jobs');
    return response.data.slice(0, 5);
  },

  // Get all jobs for admin
  async getAllJobsForAdmin() {
    const response = await api.get('/api/jobs');
    return response.data;
  },

  // Create new job (POST to backend)
  async createJob(jobData) {
    const response = await api.post('/api/jobs', jobData);
    return response.data;
  },

  // Update job
  async updateJob(jobId, jobData) {
    // Make sure jobId is the actual job's id (number), not undefined or string "undefined"
    if (!jobId) throw new Error("Missing jobId for updateJob");
    const response = await api.put(`/api/jobs/${jobId}`, jobData);
    return response.data;
  },
  

  // Update job status (customize endpoint as needed)
  async updateJobStatus(jobId, status) {
    const response = await api.put(`/api/jobs/${jobId}`, { status });
    return response.data;
  },

  // Approve job (customize endpoint as needed)
  async approveJob(jobId) {
    const response = await api.put(`/api/jobs/${jobId}`, { status: 'active', approved: true });
    return response.data;
  },

  // Reject job (customize endpoint as needed)
  async rejectJob(jobId) {
    const response = await api.put(`/api/jobs/${jobId}`, { status: 'rejected' });
    return response.data;
  },

  // Delete job
  async deleteJob(jobId) {
    // Calls backend DELETE /api/jobs/{jobId}
    if (!jobId) throw new Error("Missing jobId for deleteJob");
    const response = await api.delete(`/api/jobs/${jobId}`);
    return response.data;
  },

  // Bulk update jobs (implement backend endpoint if needed)
  async bulkUpdateJobs(jobIds, action) {
    // Example: POST to /api/jobs/bulk-update
    const response = await api.post('/api/jobs/bulk-update', { jobIds, action });
    return response.data;
  },

  // Get dashboard stats (backend endpoint: /api/jobs/stats/dashboard)
  async getDashboardStats() {
    const response = await api.get('/api/jobs/stats/dashboard');
    return response.data;
  },

  // Get job statistics (implement backend endpoint if needed)
  async getJobStats(period = '30days') {
    const response = await api.get(`/api/jobs/stats?period=${period}`);
    return response.data;
  }
};

export default jobService;
