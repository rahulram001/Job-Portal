import axios from 'axios';
const api = axios.create({
  baseURL: 'http://localhost:8082'
});

// User Service functions connecting to actual backend API
export const userService = {
  // Authentication
  async login(credentials) {
    try {
      const response = await api.post('/api/users/login', credentials, {
        headers: { 'Content-Type': 'application/json' }
      });
      if (response.data && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      // Show backend error message if available
      if (error.response && error.response.data && error.response.data.error) {
        alert("Login failed: " + error.response.data.error);
      }
      console.error("Login API error:", error);
      throw error;
    }
  },

  async register(userData) {
    const formData = new FormData();
    formData.append('firstName', userData.firstName?.trim() || "");
    formData.append('lastName', userData.lastName?.trim() || "");
    formData.append('email', userData.email?.trim() || "");
    formData.append('password', userData.password || "");
    formData.append('phone', userData.phone?.trim() || "");
    formData.append('location', userData.location?.trim() || "");
    formData.append('experience', userData.experience?.trim() || "");
    formData.append('skills', userData.skills?.trim() || "");
    if (userData.resume) {
      formData.append('resume', userData.resume, userData.resume.name);
    }
    // Do NOT send role

    // Debug: log FormData keys and values before sending
    for (let pair of formData.entries()) {
      console.log(pair[0]+ ': ' + pair[1]);
    }

    console.log("Calling registration API...");

    try {
      const response = await api.post('/api/users/seeker/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      // Show backend error message if available
      if (error.response && error.response.data && error.response.data.error) {
        alert("Registration failed: " + error.response.data.error);
      } else if (error.response && error.response.status === 500) {
        alert("Registration failed: Internal Server Error. Please check backend logs for details.");
      }
      console.error("Registration API error:", error);
      throw error;
    }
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
    // Connects to backend: http://localhost:8082/api/admins/users
    const response = await api.get('/api/admin/users');
    return response.data;
  },

  async getRecentUsers() {
    // Connects to backend: http://localhost:8082/api/admins/users
    const response = await api.get('/api/admins/users');
    return response.data;
  },

  async updateUserStatus(userId, status) {
    const response = await api.put(`/api/admins/users/${userId}/status`, { status });
    return response.data;
  },

  async updateUserRole(userId, role) {
    const response = await api.put(`/api/admins/users/${userId}/role`, { role });
    return response.data;
  },

  async deleteUser(userId) {
    await api.delete(`/api/admins/users/${userId}`);
    return true;
  },

  async bulkUpdateUsers(userIds, action) {
    const response = await api.post('/api/admins/users/bulk', { userIds, action });
    return response.data;
  },

  // Stats
  async getAdminStats() {
    // Fix: use the correct backend endpoint for admin stats
    const response = await api.get('/api/admin/stats');
    return response.data;
  },

  async getUserStats(period='30days') {
    const response = await api.get(`/api/stats/users?period=${period}`);
    return response.data;
  },

  async getSystemStats(period='30days') {
    const response = await api.get(`/api/stats/system?period=${period}`);
    return response.data;
  },

  // Add employer registration and login functions
  async registerEmployer(formData) {
    const response = await fetch('http://localhost:8082/api/employees/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Registration failed');
    }
    return await response.json();
  },

  async loginEmployer(formData) {
    const response = await fetch('http://localhost:8082/api/employees/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }
    return await response.json();
  },

  async loginAdmin(formData) {
    const response = await fetch('http://localhost:8082/api/admins/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }
    return await response.json();
  },
};

export default userService;