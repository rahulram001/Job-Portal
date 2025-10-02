import api from './api';

// Set the base URL for your backend server (update port if needed)
api.defaults.baseURL = 'http://localhost:8082'; // <-- Ensure this matches your backend port

// User Service functions connecting to actual backend API
export const userService = {
  // Authentication
  async login(credentials) {
    const response = await api.post('/api/users/login', credentials);
    return response.data; // Contains user info, token, etc.
  },

  async register(userData) {
    // Map frontend fields to backend fields
    const mappedData = {
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      email: userData.email,
      password: userData.password,
      phone: userData.phone || "",
      location: userData.location || "",
      experience: userData.experience || "",
      skills: Array.isArray(userData.skills)
        ? userData.skills.join(',')
        : (userData.skills || ""),
      resume: userData.resume || ""
    };
    // Remove confirmPassword (never send to backend)
    // Remove any undefined fields (but keep empty string for explicit empty)
    Object.keys(mappedData).forEach(
      key => mappedData[key] === undefined && delete mappedData[key]
    );
    // Debug: log what is being sent
    // Remove any accidental newline in endpoint
    const response = await api.post('/api/users/register', mappedData);
    return response.data; // Response message + user info
  },

  async logout() {
    // If your backend supports logout API, call it
    // await api.post('/api/users/logout');
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  // Profile Management
  async getProfile(userId) {
    // Fetch profile by user ID
    const response = await api.get(`/api/users/${userId}`);
    return response.data;
  },

  async updateProfile(userId, profileData) {
    const response = await api.put(`/api/users/${userId}`, profileData);
    return response.data;
  },

  // Admin functions
  async getAllUsers() {
    const response = await api.get('/api/admin/users');
    return response.data;
  },

  async getRecentUsers() {
    const response = await api.get('/api/admin/users/recent');
    return response.data;
  },

  async updateUserStatus(userId, status) {
    const response = await api.put(`/api/admin/users/${userId}/status`, { status });
    return response.data;
  },

  async updateUserRole(userId, role) {
    const response = await api.put(`/api/admin/users/${userId}/role`, { role });
    return response.data;
  },

  async deleteUser(userId) {
    await api.delete(`/api/admin/users/${userId}`);
    return true;
  },

  async bulkUpdateUsers(userIds, action) {
    const response = await api.post('/api/admin/users/bulk', { userIds, action });
    return response.data;
  },

  // Stats
  async getAdminStats() {
    const response = await api.get('/api/stats/admin');
    return response.data;
  },

  async getUserStats(period='30days') {
    const response = await api.get(`/api/stats/users?period=${period}`);
    return response.data;
  },

  async getSystemStats(period='30days') {
    const response = await api.get(`/api/stats/system?period=${period}`);
    return response.data;
  }
};

export default userService;