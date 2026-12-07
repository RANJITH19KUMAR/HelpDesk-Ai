import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTickets, updateTicket, deleteTicket } from '../services/api';
import TicketTable from '../components/TicketTable';

export default function Tickets({ currentRole }) {
  const navigate = useNavigate();
  const isAdmin = currentRole === 'Admin';

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const data = await getTickets({
        status: statusFilter !== 'All' ? statusFilter : undefined,
        category: categoryFilter !== 'All' ? categoryFilter : undefined,
        search: searchQuery.trim() || undefined,
      });
      setTickets(data);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter, categoryFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTickets();
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateTicket(id, { status: newStatus });
      fetchTickets();
      if (selectedTicket && selectedTicket.id === id) {
        setSelectedTicket({ ...selectedTicket, status: newStatus });
      }
    } catch (err) {
      alert('Failed to update ticket status: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await deleteTicket(id);
        fetchTickets();
        if (selectedTicket && selectedTicket.id === id) {
          setSelectedTicket(null);
        }
      } catch (err) {
        alert('Failed to delete ticket: ' + err.message);
      }
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-3">
        <div>
          <h3 className="fw-bold mb-1">Support Tickets Management</h3>
          <p className="text-muted mb-0">Browse, monitor, and update submitted IT service desk requests.</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={fetchTickets}>
            <i className="bi bi-arrow-clockwise me-1"></i> Refresh
          </button>
          <button className="btn btn-primary-blue btn-sm" onClick={() => navigate('/create-ticket')}>
            <i className="bi bi-plus-lg me-1"></i> Create Ticket
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="card card-enterprise mb-4">
        <div className="card-body p-3">
          <div className="row g-3 align-items-center">
            {/* Search form */}
            <div className="col-12 col-md-5">
              <form onSubmit={handleSearchSubmit} className="input-group input-group-sm">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by ID, title, or employee..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button className="btn btn-outline-secondary" type="submit">
                  <i className="bi bi-search"></i>
                </button>
              </form>
            </div>

            {/* Status Filter */}
            <div className="col-6 col-md-3">
              <div className="d-flex align-items-center gap-2">
                <small className="text-muted fw-semibold">Status:</small>
                <select
                  className="form-select form-select-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Category Filter */}
            <div className="col-6 col-md-4">
              <div className="d-flex align-items-center gap-2">
                <small className="text-muted fw-semibold">Category:</small>
                <select
                  className="form-select form-select-sm"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Hardware">Hardware</option>
                  <option value="Software">Software</option>
                  <option value="Network">Network</option>
                  <option value="Access">Access</option>
                  <option value="Email">Email</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="card card-enterprise shadow-sm">
        <div className="card-enterprise-header d-flex justify-content-between align-items-center">
          <span>Tickets Catalog ({tickets.length})</span>
          {loading && <span className="spinner-border spinner-border-sm text-primary"></span>}
        </div>
        <div className="card-body p-0">
          <TicketTable
            tickets={tickets}
            onSelectTicket={(t) => setSelectedTicket(t)}
            onStatusChange={handleStatusChange}
            onDeleteTicket={handleDelete}
            isAdmin={isAdmin}
          />
        </div>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold">
                    <span className="font-monospace text-primary me-2">{selectedTicket.ticket_id}</span>
                    {selectedTicket.issue_title}
                  </h5>
                  <span className="text-muted small">Submitted on {selectedTicket.created_at?.slice(0, 16)}</span>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedTicket(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row g-3 mb-3">
                  <div className="col-6 col-md-3">
                    <small className="text-muted d-block">Employee</small>
                    <div className="fw-semibold">{selectedTicket.employee_name}</div>
                    <small className="text-muted">{selectedTicket.email}</small>
                  </div>
                  <div className="col-6 col-md-3">
                    <small className="text-muted d-block">Category</small>
                    <span className="badge bg-light text-dark border">{selectedTicket.category}</span>
                  </div>
                  <div className="col-6 col-md-3">
                    <small className="text-muted d-block">Priority</small>
                    <span className="badge bg-primary-subtle text-primary border">{selectedTicket.priority}</span>
                  </div>
                  <div className="col-6 col-md-3">
                    <small className="text-muted d-block">ServiceNow Incident</small>
                    <span className="font-monospace fw-semibold text-primary">
                      {selectedTicket.servicenow_incident_number || '--'}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="fw-semibold small text-muted">Issue Description</label>
                  <div className="p-3 bg-light rounded border text-dark" style={{ whiteSpace: 'pre-wrap' }}>
                    {selectedTicket.issue_description}
                  </div>
                </div>

                {selectedTicket.summary && (
                  <div className="mb-3">
                    <label className="fw-semibold small text-muted">AI Executive Summary</label>
                    <div className="p-3 bg-info-subtle text-info-emphasis rounded border border-info-subtle small">
                      {selectedTicket.summary}
                    </div>
                  </div>
                )}

                {/* Status Update Quick Buttons */}
                <div className="pt-3 border-top">
                  <label className="fw-semibold small text-muted d-block mb-2">Update Ticket Status</label>
                  <div className="btn-group btn-group-sm">
                    {['Open', 'In Progress', 'Resolved', 'Closed'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`btn ${selectedTicket.status === s ? 'btn-primary' : 'btn-outline-secondary'}`}
                        onClick={() => handleStatusChange(selectedTicket.id, s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedTicket(null)}
                >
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
