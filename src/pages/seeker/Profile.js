import React, { useState, useEffect } from 'react';
import ResumeUpload from '../../components/ResumeUpload';
import { userService } from '../../services/userService';
import '../../styles/pages.css';

const SeekerProfile = () => {
  // Make sure to add all registration fields here and in the backend response
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    experience: '',
    skills: '',
    education: '',
    summary: '',
    resume: null,
    // Add all registration fields here, e.g.:
    // dob: '',
    // gender: '',
    // etc.
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const userId = user?.id;
      if (!userId) {
        alert('User not logged in');
        return;
      }
      const userProfile = await userService.getProfile(userId);

      // Split name into firstName and lastName (if needed)
      let firstName = '';
      let lastName = '';
      if (userProfile.name) {
        const nameParts = userProfile.name.split(' ');
        firstName = nameParts[0];
        lastName = nameParts.slice(1).join(' ');
      }

      setProfile({
        firstName,
        lastName,
        email: userProfile.email || '',
        phone: userProfile.phone || '',
        location: userProfile.location || '',
        experience: userProfile.experience || '',
        skills: userProfile.skills || '',
        education: userProfile.education || '',
        summary: userProfile.summary || '',
        resume: userProfile.resume || null,
        // Map all registration fields from backend response here, e.g.:
        // dob: userProfile.dob || '',
        // gender: userProfile.gender || '',
        // etc.
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      // Show backend error message if available
      if (error.response && error.response.data && error.response.data.error) {
        alert('Failed to load profile: ' + error.response.data.error);
      } else {
        alert('Failed to load profile. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSkillsChange = (e) => {
    setProfile(prev => ({
      ...prev,
      skills: e.target.value
    }));
  };

  const handleResumeUpload = (file) => {
    setProfile(prev => ({
      ...prev,
      resume: file
    }));
  };

  const handleResumeRemove = () => {
    setProfile(prev => ({
      ...prev,
      resume: null
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save changes for the logged-in user
      const user = JSON.parse(localStorage.getItem('user'));
      const userId = user?.id;
      if (!userId) {
        alert('User not logged in');
        setSaving(false);
        return;
      }
      await userService.updateProfile(userId, profile);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading profile...</div>;
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <h1>My Profile</h1>
          <p>Manage your personal information and professional details</p>
        </div>

        <div className="profile-content">
          <div className="profile-sidebar">
            <div className="profile-tabs">
              <button 
                className={`tab-button ${activeTab === 'personal' ? 'active' : ''}`}
                onClick={() => setActiveTab('personal')}
              >
                Personal Info
              </button>
              <button 
                className={`tab-button ${activeTab === 'professional' ? 'active' : ''}`}
                onClick={() => setActiveTab('professional')}
              >
                Professional
              </button>
              <button 
                className={`tab-button ${activeTab === 'resume' ? 'active' : ''}`}
                onClick={() => setActiveTab('resume')}
              >
                Resume
              </button>
            </div>
          </div>

          <div className="profile-main">
            {activeTab === 'personal' && (
              <div className="profile-section">
                <h2>Personal Information</h2>
                <form className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="firstName">First Name</label>
                      <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        value={profile.firstName}
                        onChange={handleChange}
                        placeholder="Enter your first name"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="lastName">Last Name</label>
                      <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        value={profile.lastName}
                        onChange={handleChange}
                        placeholder="Enter your last name"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={profile.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="phone">Phone Number</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={profile.phone}
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="location">Location</label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={profile.location}
                      onChange={handleChange}
                      placeholder="City, State, Country"
                    />
                  </div>
                  {/* Render any additional registration fields here if needed */}
                </form>
              </div>
            )}

            {activeTab === 'professional' && (
              <div className="profile-section">
                <h2>Professional Information</h2>
                <form className="profile-form">
                  <div className="form-group">
                    <label htmlFor="experience">Experience Level</label>
                    <select
                      id="experience"
                      name="experience"
                      value={profile.experience}
                      onChange={handleChange}
                    >
                      <option value="">Select experience level</option>
                      <option value="entry">Entry Level (0-2 years)</option>
                      <option value="mid">Mid Level (3-5 years)</option>
                      <option value="senior">Senior Level (6-10 years)</option>
                      <option value="executive">Executive (10+ years)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="skills">Skills</label>
                    <textarea
                      id="skills"
                      name="skills"
                      value={profile.skills}
                      onChange={handleSkillsChange}
                      placeholder="List your key skills (comma separated)"
                      rows="4"
                    />
                    <small>Separate skills with commas</small>
                  </div>

                  <div className="form-group">
                    <label htmlFor="education">Education</label>
                    <textarea
                      id="education"
                      name="education"
                      value={profile.education}
                      onChange={handleChange}
                      placeholder="Describe your educational background"
                      rows="3"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="summary">Professional Summary</label>
                    <textarea
                      id="summary"
                      name="summary"
                      value={profile.summary}
                      onChange={handleChange}
                      placeholder="Write a brief summary of your professional background"
                      rows="5"
                    />
                  </div>
                  {/* Render any additional registration fields here if needed */}
                </form>
              </div>
            )}

            {activeTab === 'resume' && (
              <div className="profile-section">
                <h2>Resume Management</h2>
                <ResumeUpload
                  onUpload={handleResumeUpload}
                  onRemove={handleResumeRemove}
                  currentResume={profile.resume}
                />
              </div>
            )}

            <div className="profile-actions">
              <button 
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeekerProfile;
