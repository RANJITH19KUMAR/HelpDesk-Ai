import React, { useEffect, useState } from 'react';
import { checkHealth } from '../services/api';

export default function Navbar({ currentRole, setCurrentRole }) {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch((err) => console.log('Backend health check error:', err.message));
  }, []);

  const isSnowLive = health?.servicenow_service?.is_configured;

  return (
    <header className="top-navbar">
      <div className="d-flex align-items-center gap-3">
        <span className="text-secondary small fw-medium">Enterprise ITSM Operations</span>
        <span className="text-muted">/</span>
        <span className="badge bg-light text-dark border">
          <i className="bi bi-database me-1 text-primary"></i>
          MongoDB: {health?.database?.includes('Connected') ? 'Atlas / Local Connected' : 'Checking...'}
        </span>
        <span className={`badge ${isSnowLive ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'}`}>
          <i className="bi bi-plug me-1"></i>
          ServiceNow: {isSnowLive ? 'Live API' : 'Mock Mode'}
        </span>
      </div>

      <div className="d-flex align-items-center gap-3">
        {/* Demo Role Switcher */}
        <div className="d-flex align-items-center bg-light border rounded px-2 py-1">
          <span className="small text-muted me-2">Role:</span>
          <div className="btn-group btn-group-sm" role="group">
            <button
              type="button"
              className={`btn btn-sm ${currentRole === 'Employee' ? 'btn-primary' : 'btn-light'}`}
              onClick={() => setCurrentRole('Employee')}
            >
              Employee
            </button>
            <button
              type="button"
              className={`btn btn-sm ${currentRole === 'Admin' ? 'btn-primary' : 'btn-light'}`}
              onClick={() => setCurrentRole('Admin')}
            >
              IT Admin
            </button>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 border-start ps-3">
          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold"
            style={{ width: 36, height: 36, fontSize: '0.9rem' }}
          >
            {currentRole === 'Admin' ? 'AD' : 'EM'}
          </div>
          <div className="d-none d-md-block" style={{ lineHeight: 1.2 }}>
            <div className="small fw-semibold">{currentRole === 'Admin' ? 'IT Administrator' : 'Staff Employee'}</div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>{currentRole === 'Admin' ? 'admin@company.com' : 'employee@company.com'}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
