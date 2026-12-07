import React from 'react';

const priorityBadge = (priority) => {
  switch (priority) {
    case 'Critical':
      return 'badge-priority-critical';
    case 'High':
      return 'badge-priority-high';
    case 'Medium':
      return 'badge-priority-medium';
    case 'Low':
      return 'badge-priority-low';
    default:
      return 'bg-light text-dark';
  }
};

const statusBadge = (status) => {
  switch (status) {
    case 'Open':
      return 'badge-status-open';
    case 'In Progress':
      return 'badge-status-inprogress';
    case 'Resolved':
      return 'badge-status-resolved';
    case 'Closed':
      return 'badge-status-closed';
    default:
      return 'bg-light text-dark';
  }
};

export default function TicketTable({ tickets = [], onSelectTicket, onStatusChange, onDeleteTicket, isAdmin = false }) {
  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-center py-5 text-muted">
        <i className="bi bi-inbox fs-1 d-block mb-2 text-secondary"></i>
        <p className="mb-0">No tickets found.</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr className="small text-uppercase text-secondary">
            <th>Ticket ID</th>
            <th>Employee</th>
            <th>Issue Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>ServiceNow #</th>
            <th className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.id || t.ticket_id}>
              <td className="fw-semibold text-primary font-monospace">{t.ticket_id}</td>
              <td>
                <div className="fw-medium text-dark">{t.employee_name}</div>
                <div className="text-muted small">{t.email}</div>
              </td>
              <td style={{ maxWidth: 280 }}>
                <div className="text-truncate fw-medium" title={t.issue_title}>
                  {t.issue_title}
                </div>
                {t.summary && (
                  <div className="text-muted small text-truncate" title={t.summary}>
                    {t.summary}
                  </div>
                )}
              </td>
              <td>
                <span className="badge bg-light text-dark border">{t.category}</span>
              </td>
              <td>
                <span className={`badge ${priorityBadge(t.priority)} px-2 py-1`}>
                  {t.priority}
                </span>
              </td>
              <td>
                <span className={`badge ${statusBadge(t.status)} px-2 py-1`}>
                  {t.status}
                </span>
              </td>
              <td>
                {t.servicenow_incident_number ? (
                  <span className="badge bg-light text-primary border font-monospace" title="Synchronized with ServiceNow">
                    <i className="bi bi-link-45deg me-1"></i>
                    {t.servicenow_incident_number}
                  </span>
                ) : (
                  <span className="text-muted small">--</span>
                )}
              </td>
              <td className="text-end">
                <div className="btn-group btn-group-sm">
                  {onSelectTicket && (
                    <button
                      className="btn btn-outline-secondary"
                      title="View Details"
                      onClick={() => onSelectTicket(t)}
                    >
                      <i className="bi bi-eye"></i>
                    </button>
                  )}
                  {isAdmin && onStatusChange && (
                    <div className="dropdown d-inline-block">
                      <button
                        className="btn btn-outline-secondary dropdown-toggle"
                        type="button"
                        data-bs-toggle="dropdown"
                      >
                        Status
                      </button>
                      <ul className="dropdown-menu dropdown-menu-end shadow-sm">
                        <li>
                          <button className="dropdown-item" onClick={() => onStatusChange(t.id, 'Open')}>
                            Mark Open
                          </button>
                        </li>
                        <li>
                          <button className="dropdown-item" onClick={() => onStatusChange(t.id, 'In Progress')}>
                            Mark In Progress
                          </button>
                        </li>
                        <li>
                          <button className="dropdown-item" onClick={() => onStatusChange(t.id, 'Resolved')}>
                            Mark Resolved
                          </button>
                        </li>
                        <li>
                          <button className="dropdown-item" onClick={() => onStatusChange(t.id, 'Closed')}>
                            Mark Closed
                          </button>
                        </li>
                      </ul>
                    </div>
                  )}
                  {isAdmin && onDeleteTicket && (
                    <button
                      className="btn btn-outline-danger"
                      title="Delete Ticket"
                      onClick={() => onDeleteTicket(t.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
