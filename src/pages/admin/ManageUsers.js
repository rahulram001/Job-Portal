import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Use axios directly for admin API
import '../../styles/pages.css';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [users, filter, searchTerm]);

  const loadUsers = async () => {
    try {
      // Use the correct admin API endpoint for all registered users
      const response = await axios.get('http://localhost:8082/api/admin/users');
      setUsers(response.data);
    } catch (error) {
      if (error.message === 'Network Error') {
        alert('Network Error: Backend server is not reachable. Please check if http://localhost:8082 is running.');
      } else {
        console.error('Error loading users:', error);
        alert('Failed to load users from backend.');
      }
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...users];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply role filter
    if (filter !== 'all') {
      filtered = filtered.filter(user => user.role === filter);
    }

    setFilteredUsers(filtered);
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      await userService.updateUserStatus(userId, newStatus);
      setUsers(prev => 
        prev.map(user => 
          user.id === userId ? { ...user, status: newStatus } : user
        )
      );
      alert(`User status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating user status:', error);
      alert('Failed to update user status');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await userService.updateUserRole(userId, newRole);
      setUsers(prev => 
        prev.map(user => 
          user.id === userId ? { ...user, role: newRole } : user
        )
      );
      alert(`User role updated to ${newRole}`);
    } catch (error) {
      console.error('Error updating user role:', error);
      alert('Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userService.deleteUser(userId);
        setUsers(prev => prev.filter(user => user.id !== userId));
        alert('User deleted successfully');
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user');
      }
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) {
      alert('Please select users first');
      return;
    }

    if (window.confirm(`Are you sure you want to ${action} ${selectedUsers.length} user(s)?`)) {
      try {
        await userService.bulkUpdateUsers(selectedUsers, action);
        setSelectedUsers([]);
        loadUsers(); // Reload users
        alert(`Bulk ${action} completed successfully`);
      } catch (error) {
        console.error(`Error performing bulk ${action}:`, error);
        alert(`Failed to ${action} users`);
      }
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'status-active';
      case 'inactive':
        return 'status-inactive';
      case 'pending':
        return 'status-pending';
      case 'suspended':
        return 'status-suspended';
      default:
        return 'status-default';
    }
  };

  const getRoleColor = (role) => {
    if (!role) return 'role-default';
    switch (role.toLowerCase()) {
      case 'admin':
        return 'role-admin';
      case 'employer':
        return 'role-employer';
      case 'seeker':
        return 'role-seeker';
      default:
        return 'role-default';
    }
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="manage-users-page">
      <div className="container">
        <div className="page-header">
          <h1>Manage Users</h1>
          <p>View and manage user accounts</p>
        </div>

        {/* Filters and Search */}
        <div className="users-filters">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search users by name, email, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="filter-tabs">
            <button 
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({users.length})
            </button>
            <button 
              className={`filter-tab ${filter === 'seeker' ? 'active' : ''}`}
              onClick={() => setFilter('seeker')}
            >
              Job Seekers ({users.filter(user => user.role === 'seeker').length})
            </button>
            <button 
              className={`filter-tab ${filter === 'employer' ? 'active' : ''}`}
              onClick={() => setFilter('employer')}
            >
              Employers ({users.filter(user => user.role === 'employer').length})
            </button>
            <button 
              className={`filter-tab ${filter === 'admin' ? 'active' : ''}`}
              onClick={() => setFilter('admin')}
            >
              Admins ({users.filter(user => user.role === 'admin').length})
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <div className="bulk-actions">
            <span>{selectedUsers.length} user(s) selected</span>
            <div className="bulk-buttons">
              <button 
                className="btn btn-outline btn-sm"
                onClick={() => handleBulkAction('activate')}
              >
                Activate
              </button>
              <button 
                className="btn btn-outline btn-sm"
                onClick={() => handleBulkAction('deactivate')}
              >
                Deactivate
              </button>
              <button 
                className="btn btn-danger btn-sm"
                onClick={() => handleBulkAction('delete')}
              >
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Users Table */}
        <div className="users-table-container">
          {filteredUsers.length === 0 ? (
            <div className="no-users">
              <h3>No users found</h3>
              <p>No users match your search criteria.</p>
            </div>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Last Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => handleSelectUser(user.id)}
                      />
                    </td>
                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                          <h4>{user.name}</h4>
                          <p>{user.email}</p>
                          {user.phone && <p>{user.phone}</p>}
                          {user.location && <p>Location: {user.location}</p>}
                          {user.experience && <p>Experience: {user.experience}</p>}
                          {user.skills && <p>Skills: {user.skills}</p>}
                          {user.resume && <p>
                            Resume: <a href={user.resume} target="_blank" rel="noopener noreferrer">View</a>
                          </p>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className={`role-select ${getRoleColor(user.role)}`}
                      >
                        <option value="seeker">Job Seeker</option>
                        <option value="employer">Employer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      <select
                        value={user.status}
                        onChange={(e) => handleStatusChange(user.id, e.target.value)}
                        className={`status-select ${getStatusColor(user.status)}`}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="pending">Pending</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </td>
                    <td>{user.joinedDate}</td>
                    <td>{user.lastActive || 'Never'}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn btn-outline btn-sm">
                          View
                        </button>
                        <button className="btn btn-outline btn-sm">
                          Edit
                        </button>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteUser(user.id)}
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

        {/* User Stats Summary */}
        {users.length > 0 && (
          <div className="users-summary">
            <div className="summary-card">
              <h3>Total Users</h3>
              <span className="summary-number">{users.length}</span>
            </div>
            <div className="summary-card">
              <h3>Job Seekers</h3>
              <span className="summary-number">
                {users.filter(user => user.role === 'seeker').length}
              </span>
            </div>
            <div className="summary-card">
              <h3>Employers</h3>
              <span className="summary-number">
                {users.filter(user => user.role === 'employer').length}
              </span>
            </div>
            <div className="summary-card">
              <h3>Active Users</h3>
              <span className="summary-number">
                {users.filter(user => user.status === 'active').length}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;
