import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ProfilePage.css';

function Profile() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    experience: [{ company: '', role: '', duration: '' }],
    education: [{ institution: '', degree: '', year: '' }],
    skills: '',
  });

  const [serverMessage, setServerMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user profile data when the component loads
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
            // If the user isn't logged in, redirect them
            window.location.href = '/login';
            return;
        }

        const response = await axios.get('http://localhost:5000/api/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });

        // If there's data from the server, populate the form
        if (response.data) {
          // Use a functional update to avoid dependency warnings
          setFormData(prevData => ({
            ...prevData,
            ...response.data,
            // Ensure experience/education are arrays even if server returns null
            experience: response.data.experience || [{ company: '', role: '', duration: '' }],
            education: response.data.education || [{ institution: '', degree: '', year: '' }],
          }));
        }
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        setServerMessage('Could not load your profile data.');
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []); // The empty array ensures this runs only once on mount

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  // A generic handler for nested fields like experience and education
  const handleNestedChange = (index, event, section) => {
    const values = [...formData[section]];
    values[index][event.target.name] = event.target.value;
    setFormData({ ...formData, [section]: values });
  };

  const handleAddField = (section) => {
    const newItem = section === 'experience'
      ? { company: '', role: '', duration: '' }
      : { institution: '', degree: '', year: '' };
    setFormData({ ...formData, [section]: [...formData[section], newItem] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerMessage('');
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/save-profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setServerMessage('Profile saved successfully!');
      console.log('Profile saved:', response.data);
    } catch (err) {
      console.error('Failed to save profile:', err);
      setServerMessage('Failed to save profile. Please try again.');
    }
  };

  if (isLoading) {
    return <div className="loading-container">Loading Profile...</div>;
  }

  return (
    <div className="profile-page-container">
      <form className="profile-form" onSubmit={handleSubmit}>
        <h2>Your Profile</h2>
        {serverMessage && <p className="server-message">{serverMessage}</p>}

        <div className="form-section">
          <h3>Personal Details</h3>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} />
          </div>
        </div>

        <div className="form-section">
          <h3>Work Experience</h3>
          {formData.experience.map((exp, index) => (
            <div key={index} className="nested-form-group">
              <input name="company" placeholder="Company" value={exp.company} onChange={e => handleNestedChange(index, e, 'experience')} />
              <input name="role" placeholder="Role" value={exp.role} onChange={e => handleNestedChange(index, e, 'experience')} />
              <input name="duration" placeholder="Duration (e.g., 2020-2022)" value={exp.duration} onChange={e => handleNestedChange(index, e, 'experience')} />
            </div>
          ))}
          <button type="button" onClick={() => handleAddField('experience')}>+ Add Experience</button>
        </div>

        <div className="form-section">
          <h3>Education</h3>
          {formData.education.map((edu, index) => (
            <div key={index} className="nested-form-group">
              <input name="institution" placeholder="Institution" value={edu.institution} onChange={e => handleNestedChange(index, e, 'education')} />
              <input name="degree" placeholder="Degree" value={edu.degree} onChange={e => handleNestedChange(index, e, 'education')} />
              <input name="year" placeholder="Year of Completion" value={edu.year} onChange={e => handleNestedChange(index, e, 'education')} />
            </div>
          ))}
          <button type="button" onClick={() => handleAddField('education')}>+ Add Education</button>
        </div>

        <div className="form-section">
          <h3>Skills</h3>
          <div className="form-group">
            <label>Skills (comma-separated)</label>
            <textarea name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g., React, Node.js, Python"></textarea>
          </div>
        </div>

        <button type="submit" className="save-button">Save Profile</button>
      </form>
    </div>
  );
}

export default Profile;

