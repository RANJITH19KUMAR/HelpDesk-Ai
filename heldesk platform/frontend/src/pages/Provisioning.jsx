import React, { useState, useEffect } from 'react';
import {
  getSoftwareRequests,
  createSoftwareRequest,
  approveSoftwareRequest,
  rejectSoftwareRequest,
} from '../services/api';

const SOFTWARE_CATALOG = [
  'Visual Studio Code',
  'Python 3.12 Runtime',
  'Google Chrome Enterprise',
  'Git Version Control',
  'IntelliJ IDEA Ultimate',
  'Docker Desktop Enterprise',
  'Slack Desktop Client',
  'Node.js LTS Environment',
  'Postman API Client',
];

export default function Provisioning({ currentRole }) {
  const isAdmin = currentRole === 'Admin';

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  // Form
  const [formData, setFormData] = useState({
    employee_name: '',
    email: '',
    software_name: SOFTWARE_CATALOG[0],
    business_reason: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [activeRequestLog, setActiveRequestLog] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await getSoftwareRequests(statusFilter !== 'All' ? statusFilter : undefined);
      setRequests(data);
    } catch (err) {
      console.error('Failed to load software requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.employee_name || !formData.email || !formData.business_reason) {
      alert('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    try {
      await createSoftwareRequest(formData);
      setFormData({
        employee_name: '',
        email: '',
        software_name: SOFTWARE_CATALOG[0],
        business_reason: '',
      });
      fetchRequests();
      alert('Software provisioning request submitted successfully.');
    } catch (err) {
      alert('Failed to submit request: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      const updated = await approveSoftwareRequest(id);
      fetchRequests();
      setActiveRequestLog(updated);
    } catch (err) {
      alert('Failed to approve request: ' + err.message);
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Enter rejection reason:', 'Software not approved for employee role.');
    if (reason !== null) {
      try {
        const updated = await rejectSoftwareRequest(id, reason);
        fetchRequests();
        setActiveRequestLog(updated);
      } catch (err) {
        alert('Failed to reject request: ' + err.message);
      }
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-3">
        <div>
          <h3 className="fw-bold mb-1">Software Provisioning Automation</h3>
          <p className="text-muted mb-0">
            Self-service enterprise software catalog with simulated automated provisioning and license validation.
          </p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={fetchRequests}>
            <i className="bi bi-arrow-clockwise me-1"></i> Refresh
          </button>
        </div>
      </div>

      <div className="row g-4">
        {/* Request Submission Form */}
        <div className="col-12 col-lg-5">
          <div className="card card-enterprise shadow-sm">
            <div className="card-enterprise-header">Request Enterprise Software</div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Employee Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Alice Smith"
                    value={formData.employee_name}
                    onChange={(e) => setFormData({ ...formData, employee_name: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small">Corporate Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="e.g. alice.smith@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small">Software Package *</label>
                  <select
                    className="form-select"
                    value={formData.software_name}
                    onChange={(e) => setFormData({ ...formData, software_name: e.target.value })}
                  >
                    {SOFTWARE_CATALOG.map((sw) => (
                      <option key={sw} value={sw}>
                        {sw}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small">Business Reason *</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Explain why this software is needed for your project or role..."
                    value={formData.business_reason}
                    onChange={(e) => setFormData({ ...formData, business_reason: e.target.value })}
                    required
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-primary-blue w-100" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                      Submitting Request...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send me-1"></i> Submit Software Request
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Requests Management Table */}
        <div className="col-12 col-lg-7">
          <div className="card card-enterprise shadow-sm">
            <div className="card-enterprise-header d-flex justify-content-between align-items-center">
              <span>Software Requests Catalog</span>
              <div className="d-flex align-items-center gap-2">
                <small className="text-muted">Filter:</small>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 'auto' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All</option>
                  <option value="Pending">Pending</option>
                  <option value="Provisioned">Provisioned</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase text-secondary">
                    <tr>
                      <th>Request ID</th>
                      <th>Requester</th>
                      <th>Software</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-muted">
                          No software requests found.
                        </td>
                      </tr>
                    ) : (
                      requests.map((r) => (
                        <tr key={r.id || r.request_id}>
                          <td className="font-monospace text-primary fw-semibold">{r.request_id}</td>
                          <td>
                            <div className="fw-medium text-dark">{r.employee_name}</div>
                            <small className="text-muted">{r.email}</small>
                          </td>
                          <td className="fw-medium">{r.software_name}</td>
                          <td>
                            <span
                              className={`badge ${
                                r.status === 'Provisioned'
                                  ? 'bg-success-subtle text-success border border-success-subtle'
                                  : r.status === 'Rejected'
                                  ? 'bg-danger-subtle text-danger border border-danger-subtle'
                                  : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                          <td className="text-end">
                            <div className="btn-group btn-group-sm">
                              {/* Audit logs trigger */}
                              <button
                                className="btn btn-outline-secondary"
                                title="View Provisioning Audit Logs"
                                onClick={() => setActiveRequestLog(r)}
                              >
                                <i className="bi bi-clock-history"></i>
                              </button>

                              {/* Admin Approval controls */}
                              {isAdmin && r.status === 'Pending' && (
                                <>
                                  <button
                                    className="btn btn-outline-success"
                                    title="Approve & Provision Software"
                                    onClick={() => handleApprove(r.id)}
                                  >
                                    <i className="bi bi-check-lg"></i> Approve
                                  </button>
                                  <button
                                    className="btn btn-outline-danger"
                                    title="Reject Request"
                                    onClick={() => handleReject(r.id)}
                                  >
                                    <i className="bi bi-x-lg"></i>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Provisioning Audit Log Modal */}
      {activeRequestLog && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Provisioning History ({activeRequestLog.request_id})
                </h5>
                <button type="button" className="btn-close" onClick={() => setActiveRequestLog(null)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="fw-semibold">{activeRequestLog.software_name}</span>
                    <span className="badge bg-light text-dark border">{activeRequestLog.status}</span>
                  </div>
                  <small className="text-muted">Requested by: {activeRequestLog.employee_name} ({activeRequestLog.email})</small>
                </div>

                <div className="p-3 bg-light rounded border small mb-3">
                  <span className="fw-semibold text-secondary d-block mb-1">Business Reason:</span>
                  <div>{activeRequestLog.business_reason}</div>
                </div>

                <label className="fw-semibold small text-secondary mb-2">Automated Provisioning Event Logs:</label>
                <div className="bg-dark text-white p-3 rounded font-monospace small" style={{ maxHeight: 200, overflowY: 'auto' }}>
                  {activeRequestLog.provisioning_logs && activeRequestLog.provisioning_logs.length > 0 ? (
                    activeRequestLog.provisioning_logs.map((log, i) => (
                      <div key={i} className="mb-1 text-light">
                        <span className="text-info">&gt;</span> {log}
                      </div>
                    ))
                  ) : (
                    <div className="text-muted">No logs recorded yet.</div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveRequestLog(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
