import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './DownloadPage.css';

// --- Animated SVG Icons for Different States ---
const LoadingIcon = () => (
  <svg className="spinner" viewBox="0 0 50 50">
    <circle className="path" cx="25" cy="25" r="20" fill="none" strokeWidth="5"></circle>
  </svg>
);
const SuccessIcon = () => (
  <svg className="checkmark" viewBox="0 0 52 52">
    <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
    <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
  </svg>
);
const ErrorIcon = () => (
  <svg className="error" viewBox="0 0 52 52">
    <circle className="error-circle" cx="26" cy="26" r="25" fill="none" />
    <path className="error-line1" d="M17 17 35 35" fill="none" />
    <path className="error-line2" d="M17 35 35 17" fill="none" />
  </svg>
);

function Download() {
  const [downloadState, setDownloadState] = useState('loading');
  const [pdfUrl, setPdfUrl] = useState('');

  useEffect(() => {
    const generatePdf = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = '/login';
          return;
        }
        const response = await axios.get('http://localhost:5000/api/generate-pdf', {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob',
        });
        const file = new Blob([response.data], { type: 'application/pdf' });
        const fileUrl = URL.createObjectURL(file);
        setPdfUrl(fileUrl);
        setDownloadState('success');
      } catch (err) {
        console.error('Failed to generate PDF:', err);
        setDownloadState('error');
      }
    };
    // Simulate a short delay to allow the loading animation to be seen
    setTimeout(generatePdf, 1500);
  }, []);

  const renderContent = () => {
    switch (downloadState) {
      case 'loading':
        return (
          <>
            <div className="icon-container"><LoadingIcon /></div>
            <h2>Generating Your Resume</h2>
            <p>Please wait while we prepare your personalized PDF.</p>
          </>
        );
      case 'error':
        return (
          <>
            <div className="icon-container"><ErrorIcon /></div>
            <h2>Something Went Wrong</h2>
            <p>We couldn't generate your resume. Please ensure your profile is complete and try again.</p>
            <a href="/profile" className="secondary-action-button">Back to Profile</a>
          </>
        );
      case 'success':
        return (
          <>
            <div className="icon-container"><SuccessIcon /></div>
            <h2>Ready to Download!</h2>
            <p>Your personalized resume has been successfully generated.</p>
            <a href={pdfUrl} download="resume.pdf" className="download-button">
              Download PDF
            </a>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="download-page-container">
      <div className="download-content">
        {renderContent()}
      </div>
    </div>
  );
}

export default Download;

