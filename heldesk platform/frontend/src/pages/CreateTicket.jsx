import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTicket, aiClassify } from '../services/api';

const SAMPLE_TEMPLATES = [
  {
    label: 'VPN Outage',
    name: 'Sarah Connor',
    email: 'sarah.c@company.com',
    title: 'VPN connection fails on home Wi-Fi after modern authentication',
    desc: 'Whenever I try to log in to the corporate VPN using Cisco AnyConnect, the app hangs at 98% and disconnects with timeout code 403.',
  },
  {
    label: 'Outlook Freezing',
    name: 'David Miller',
    email: 'david.m@company.com',
    title: 'Outlook application hanging on "Loading Profile"',
    desc: 'Outlook desktop client does not open. It freezes at the splash screen and has to be force-closed through Task Manager.',
  },
  {
    label: 'Hardware Fault',
    name: 'Elena Rostova',
    email: 'elena.r@company.com',
    title: 'Laptop battery draining in 45 minutes and overheating',
    desc: 'The Dell Latitude laptop fan is constantly spinning at maximum speed and the bottom chassis gets extremely hot to touch.',
  },
  {
    label: 'Access Request',
    name: 'Marcus Vance',
    email: 'marcus.v@company.com',
    title: 'Password expired and locked out of domain workstation',
    desc: 'My Active Directory password expired over the weekend and I am locked out of my corporate Windows account.',
  },
];

export default function CreateTicket() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    employee_name: '',
    email: '',
    issue_title: '',
    issue_description: '',
  });

  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);
  const [createdResult, setCreatedResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setCreatedResult(null);
  };

  const handleApplyTemplate = (tmpl) => {
    setFormData({
      employee_name: tmpl.name,
      email: tmpl.email,
      issue_title: tmpl.title,
      issue_description: tmpl.desc,
    });
    setAiPreview(null);
    setCreatedResult(null);
  };

  const handleAiPreview = async () => {
    if (!formData.issue_title || !formData.issue_description) {
      alert('Please enter an Issue Title and Description first.');
      return;
    }
    try {
      setAnalyzing(true);
      const res = await aiClassify(formData.issue_title, formData.issue_description);
      setAiPreview(res);
    } catch (err) {
      console.error('AI preview failed:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.employee_name || !formData.email || !formData.issue_title || !formData.issue_description) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await createTicket(formData);
      setCreatedResult(result);
      // Reset form
      setFormData({ employee_name: '', email: '', issue_title: '', issue_description: '' });
      setAiPreview(null);
    } catch (err) {
      console.error('Failed to create ticket:', err);
      setErrorMessage(err.response?.data?.detail || 'Failed to submit ticket. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 900 }} className="mx-auto">
      {/* Header */}
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Intelligent Ticket Intake</h3>
        <p className="text-muted mb-0">
          Submit your IT incident. Our AI model automatically predicts the category, evaluates priority, generates an executive summary, and synchronizes with ServiceNow.
        </p>
      </div>

      {/* Success Banner */}
      {createdResult && (
        <div className="card border-success bg-success-subtle mb-4 shadow-sm">
          <div className="card-body p-4">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div className="p-2 bg-success text-white rounded-circle">
                <i className="bi bi-check-lg fs-4"></i>
              </div>
              <div>
                <h5 className="fw-bold text-success-emphasis mb-0">Ticket Successfully Created!</h5>
                <span className="text-muted small">Synchronized with MongoDB and ServiceNow</span>
              </div>
            </div>

            <div className="bg-white p-3 rounded border mb-3">
              <div className="row g-2">
                <div className="col-12 col-sm-4">
                  <small className="text-muted d-block">Ticket ID</small>
                  <strong className="text-primary font-monospace fs-6">{createdResult.ticket_id}</strong>
                </div>
                <div className="col-6 col-sm-4">
                  <small className="text-muted d-block">Predicted Category</small>
                  <span className="badge bg-light text-dark border">{createdResult.category}</span>
                </div>
                <div className="col-6 col-sm-4">
                  <small className="text-muted d-block">Assigned Priority</small>
                  <span className="badge bg-primary-subtle text-primary border">{createdResult.priority}</span>
                </div>
                <div className="col-12 col-sm-4 mt-2">
                  <small className="text-muted d-block">Status</small>
                  <span className="badge bg-info-subtle text-info-emphasis">{createdResult.status}</span>
                </div>
                <div className="col-12 col-sm-8 mt-2">
                  <small className="text-muted d-block">ServiceNow Incident</small>
                  <span className="font-monospace text-dark fw-semibold">
                    <i className="bi bi-link-45deg text-primary me-1"></i>
                    {createdResult.servicenow_incident_number || '--'}
                  </span>
                </div>
                <div className="col-12 mt-2">
                  <small className="text-muted d-block">AI Generated Summary</small>
                  <div className="fst-italic text-secondary small bg-light p-2 rounded">
                    "{createdResult.summary}"
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button className="btn btn-outline-success btn-sm" onClick={() => setCreatedResult(null)}>
                <i className="bi bi-plus-lg me-1"></i> Submit Another Ticket
              </button>
              <button className="btn btn-success btn-sm" onClick={() => navigate('/tickets')}>
                <i className="bi bi-arrow-right me-1"></i> View in My Tickets
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger alert-dismissible mb-4">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {errorMessage}
        </div>
      )}

      {/* Quick Fill Templates */}
      <div className="card card-enterprise mb-4">
        <div className="card-body p-3">
          <span className="small text-muted fw-semibold me-2">
            <i className="bi bi-lightning-charge-fill text-warning me-1"></i> Quick Test Templates:
          </span>
          <div className="btn-group btn-group-sm mt-2 mt-sm-0">
            {SAMPLE_TEMPLATES.map((tmpl, idx) => (
              <button
                key={idx}
                type="button"
                className="btn btn-light border"
                onClick={() => handleApplyTemplate(tmpl)}
              >
                {tmpl.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Intake Form */}
      <div className="card card-enterprise shadow-sm">
        <div className="card-enterprise-header">Incident Details</div>
        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold small">Employee Full Name *</label>
                <div className="input-group">
                  <span className="input-group-text bg-light text-muted">
                    <i className="bi bi-person"></i>
                  </span>
                  <input
                    type="text"
                    name="employee_name"
                    className="form-control"
                    placeholder="e.g. John Doe"
                    value={formData.employee_name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold small">Corporate Email Address *</label>
                <div className="input-group">
                  <span className="input-group-text bg-light text-muted">
                    <i className="bi bi-envelope"></i>
                  </span>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="e.g. john.doe@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold small">Issue Title *</label>
              <input
                type="text"
                name="issue_title"
                className="form-control"
                placeholder="Brief summary of the issue (e.g. Wi-Fi fails to connect on 4th floor)"
                value={formData.issue_title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold small">Detailed Description *</label>
              <textarea
                name="issue_description"
                className="form-control"
                rows={4}
                placeholder="Describe what happened, any error messages, and what steps you already tried..."
                value={formData.issue_description}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            {/* AI Preview Section */}
            {aiPreview && (
              <div className="p-3 bg-light rounded border mb-4">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="fw-semibold small text-primary">
                    <i className="bi bi-stars me-1"></i> AI Triage Preview
                  </span>
                  <span className="badge bg-secondary-subtle text-secondary small" style={{ fontSize: '0.72rem' }}>
                    {aiPreview.model_used}
                  </span>
                </div>
                <div className="row g-2 small">
                  <div className="col-6 col-sm-4">
                    <span className="text-muted d-block">Category:</span>
                    <span className="badge bg-white text-dark border">{aiPreview.category}</span>
                  </div>
                  <div className="col-6 col-sm-4">
                    <span className="text-muted d-block">Priority:</span>
                    <span className="badge bg-primary-subtle text-primary">{aiPreview.priority}</span>
                  </div>
                  <div className="col-12 mt-2">
                    <span className="text-muted d-block">Executive Summary:</span>
                    <div className="text-dark">{aiPreview.summary}</div>
                  </div>
                </div>
              </div>
            )}

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={handleAiPreview}
                disabled={analyzing || !formData.issue_title || !formData.issue_description}
              >
                {analyzing ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                    Analyzing with AI...
                  </>
                ) : (
                  <>
                    <i className="bi bi-stars me-1 text-primary"></i> Preview AI Triage
                  </>
                )}
              </button>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-light border btn-sm"
                  onClick={() =>
                    setFormData({ employee_name: '', email: '', issue_title: '', issue_description: '' })
                  }
                  disabled={loading}
                >
                  Clear Form
                </button>
                <button type="submit" className="btn btn-primary-blue btn-sm px-4" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                      Submitting Ticket...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send-check me-1"></i> Submit Ticket
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
