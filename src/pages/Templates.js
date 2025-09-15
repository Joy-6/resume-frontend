import React, { useState } from 'react';
import axios from 'axios';
import './TemplatesPage.css'; // Connects the ultra-modern styles

// Using an array of objects for a more scalable data structure
const templatesData = [
  { name: 'Modern', imageUrl: 'https://placehold.co/400x565/E2E8F0/4A5568?text=Modern' },
  { name: 'Classic', imageUrl: 'https://placehold.co/400x565/D1D5DB/1F2937?text=Classic' },
  { name: 'Creative', imageUrl: 'https://placehold.co/400x565/FBCFE8/86198F?text=Creative' },
];

function Templates() {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [serverMessage, setServerMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectTemplate = async (templateName) => {
    setSelectedTemplate(templateName);
    setIsLoading(true);
    setServerMessage(`Confirming your choice: ${templateName}...`);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      // API call to the backend
      await axios.post('http://localhost:5000/api/select-template', 
        { template: templateName.toLowerCase() }, // Send name in lowercase
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log(`Template "${templateName}" selected successfully.`);
      setServerMessage('Template saved! Preparing your download...');

      // Redirect to the download page
      setTimeout(() => {
        window.location.href = '/download';
      }, 1500);

    } catch (err) {
      console.error('Failed to select template:', err);
      setServerMessage('An error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="templates-page-container">
      <div className="templates-content">
        <h2>Choose Your Template</h2>
        <p>Select a design that best fits your profile and personality.</p>

        <div className="template-cards-container">
          {templatesData.map((template) => (
            <div
              key={template.name}
              className={`template-card ${selectedTemplate === template.name ? 'selected' : ''}`}
              onClick={() => !isLoading && handleSelectTemplate(template.name)}
            >
              <img src={template.imageUrl} alt={`${template.name} resume template`} />
              <div className="template-name">{template.name}</div>
            </div>
          ))}
        </div>

        {serverMessage && <p className="server-message">{serverMessage}</p>}
      </div>
    </div>
  );
}

export default Templates;

