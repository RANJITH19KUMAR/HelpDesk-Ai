import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardStats } from '../services/api';
import StatCard from '../components/StatCard';
import TicketTable from '../components/TicketTable';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await getDashboardStats();
      setStats(data);
      setError(null);
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
      setError('Could not connect to FastAPI backend. Ensure backend is running at http://localhost:8000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div>
      {/* Page Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-3">
        <div>
          <h3 className="fw-bold mb-1">ITSM Executive Dashboard</h3>
          <p className="text-muted mb-0">Real-time overview of IT service tickets, automation, and AI workflows.</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={fetchStats} title="Refresh Dashboard">
            <i className="bi bi-arrow-clockwise me-1"></i> Refresh
          </button>
          <button className="btn btn-primary-blue btn-sm" onClick={() => navigate('/create-ticket')}>
            <i className="bi bi-plus-lg me-1"></i> New Ticket
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center" role="alert">
          <i className="bi bi-exclamation-triangle-fill fs-5 me-2"></i>
          <div>{error}</div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            title="Total Tickets"
            value={stats?.summary?.total_tickets}
            icon="bi-ticket-detailed"
            iconBg="bg-primary-subtle"
            iconColor="text-primary"
            subtext="All logged incidents & requests"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            title="Open Tickets"
            value={stats?.summary?.open_tickets}
            icon="bi-exclamation-circle"
            iconBg="bg-danger-subtle"
            iconColor="text-danger"
            subtext="Requiring IT desk action"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            title="Resolved Tickets"
            value={stats?.summary?.resolved_tickets}
            icon="bi-check2-circle"
            iconBg="bg-success-subtle"
            iconColor="text-success"
            subtext="Self-healed & closed tickets"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            title="Pending Requests"
            value={stats?.summary?.pending_requests}
            icon="bi-hourglass-split"
            iconBg="bg-warning-subtle"
            iconColor="text-warning-emphasis"
            subtext="Software provisioning awaiting review"
          />
        </div>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="card card-enterprise mb-4">
        <div className="card-body p-3">
          <div className="row g-2 text-center">
            <div className="col-6 col-md-3">
              <button
                className="btn btn-light w-100 py-3 border d-flex flex-column align-items-center gap-1"
                onClick={() => navigate('/create-ticket')}
              >
                <i className="bi bi-pencil-square fs-4 text-primary"></i>
                <span className="fw-semibold small">Submit IT Ticket</span>
              </button>
            </div>
            <div className="col-6 col-md-3">
              <button
                className="btn btn-light w-100 py-3 border d-flex flex-column align-items-center gap-1"
                onClick={() => navigate('/resolution')}
              >
                <i className="bi bi-shield-check fs-4 text-success"></i>
                <span className="fw-semibold small">AI Self-Heal</span>
              </button>
            </div>
            <div className="col-6 col-md-3">
              <button
                className="btn btn-light w-100 py-3 border d-flex flex-column align-items-center gap-1"
                onClick={() => navigate('/chatbot')}
              >
                <i className="bi bi-robot fs-4 text-info"></i>
                <span className="fw-semibold small">AI Assistant</span>
              </button>
            </div>
            <div className="col-6 col-md-3">
              <button
                className="btn btn-light w-100 py-3 border d-flex flex-column align-items-center gap-1"
                onClick={() => navigate('/provisioning')}
              >
                <i className="bi bi-laptop fs-4 text-warning"></i>
                <span className="fw-semibold small">Software Request</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* Priority & Category Breakdown */}
        <div className="col-12 col-lg-4">
          <div className="card card-enterprise h-100">
            <div className="card-enterprise-header">Ticket Priority Distribution</div>
            <div className="card-body p-4">
              {stats?.priority_distribution ? (
                <div className="d-flex flex-column gap-3">
                  {Object.entries(stats.priority_distribution).map(([prio, count]) => {
                    const total = stats.summary.total_tickets || 1;
                    const pct = Math.round((count / total) * 100);
                    const colorMap = {
                      Critical: 'bg-danger',
                      High: 'bg-warning',
                      Medium: 'bg-primary',
                      Low: 'bg-secondary',
                    };
                    return (
                      <div key={prio}>
                        <div className="d-flex justify-content-between small mb-1">
                          <span className="fw-semibold">{prio}</span>
                          <span className="text-muted">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="progress" style={{ height: 7 }}>
                          <div
                            className={`progress-bar ${colorMap[prio] || 'bg-primary'}`}
                            role="progressbar"
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-muted small">Loading distribution...</div>
              )}

              <hr className="my-4" />

              <div className="fw-semibold small text-uppercase text-secondary mb-3">Category Breakdown</div>
              <div className="d-flex flex-wrap gap-2">
                {stats?.category_distribution &&
                  Object.entries(stats.category_distribution).map(([cat, count]) => (
                    <span key={cat} className="badge bg-light text-dark border px-2 py-1">
                      {cat}: <strong className="text-primary">{count}</strong>
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Tickets Table */}
        <div className="col-12 col-lg-8">
          <div className="card card-enterprise h-100">
            <div className="card-enterprise-header d-flex justify-content-between align-items-center">
              <span>Recent IT Support Tickets</span>
              <button
                className="btn btn-sm btn-link text-decoration-none text-primary p-0"
                onClick={() => navigate('/tickets')}
              >
                View All <i className="bi bi-chevron-right"></i>
              </button>
            </div>
            <div className="card-body p-0">
              <TicketTable
                tickets={stats?.recent_tickets || []}
                onSelectTicket={() => navigate('/tickets')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Software Provisioning Requests */}
      <div className="card card-enterprise">
        <div className="card-enterprise-header d-flex justify-content-between align-items-center">
          <span>Recent Software Requests</span>
          <button
            className="btn btn-sm btn-link text-decoration-none text-primary p-0"
            onClick={() => navigate('/provisioning')}
          >
            Manage Requests <i className="bi bi-chevron-right"></i>
          </button>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light small text-uppercase text-secondary">
                <tr>
                  <th>Request ID</th>
                  <th>Employee</th>
                  <th>Software</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recent_requests && stats.recent_requests.length > 0 ? (
                  stats.recent_requests.map((r) => (
                    <tr key={r.id || r.request_id}>
                      <td className="font-monospace text-primary fw-semibold">{r.request_id}</td>
                      <td>{r.employee_name}</td>
                      <td className="fw-medium">{r.software_name}</td>
                      <td>
                        <span
                          className={`badge ${
                            r.status === 'Provisioned'
                              ? 'bg-success-subtle text-success'
                              : r.status === 'Rejected'
                              ? 'bg-danger-subtle text-danger'
                              : 'bg-warning-subtle text-warning-emphasis'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="text-muted small">{r.created_at?.slice(0, 10)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      No software requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
