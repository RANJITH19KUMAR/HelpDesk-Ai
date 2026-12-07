import React from 'react';

export default function StatCard({ title, value, icon, iconBg = 'bg-primary-subtle', iconColor = 'text-primary', subtext }) {
  return (
    <div className="card card-enterprise h-100">
      <div className="card-body p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <span className="text-secondary fw-semibold small text-uppercase tracking-wider">{title}</span>
          <div
            className={`rounded-3 d-flex align-items-center justify-content-center ${iconBg} ${iconColor}`}
            style={{ width: 44, height: 44 }}
          >
            <i className={`bi ${icon} fs-4`}></i>
          </div>
        </div>
        <div className="fs-2 fw-bold text-dark">{value !== undefined ? value : '--'}</div>
        {subtext && <div className="text-muted small mt-2">{subtext}</div>}
      </div>
    </div>
  );
}
