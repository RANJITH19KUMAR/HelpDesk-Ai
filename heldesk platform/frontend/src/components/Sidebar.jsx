import React from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Dashboard', icon: 'bi-grid-1x2' },
  { path: '/tickets', label: 'My Tickets', icon: 'bi-ticket-detailed' },
  { path: '/create-ticket', label: 'Create Ticket', icon: 'bi-plus-circle' },
  { path: '/resolution', label: 'AI Resolution', icon: 'bi-shield-check' },
  { path: '/knowledge', label: 'Knowledge Base', icon: 'bi-journal-text' },
  { path: '/chatbot', label: 'AI Assistant', icon: 'bi-robot' },
  { path: '/provisioning', label: 'Software Requests', icon: 'bi-laptop' },
  { path: '/settings', label: 'Settings', icon: 'bi-gear' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <i className="bi bi-hdd-network text-primary fs-4"></i>
        <span>AI-ITSM Helpdesk</span>
      </div>

      <ul className="sidebar-nav">
        {navItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
              end={item.path === '/'}
            >
              <i className={`bi ${item.icon} fs-5`}></i>
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="sidebar-footer">
        <div className="d-flex align-items-center justify-content-between">
          <small className="text-secondary">v1.0 • Technical Prototype</small>
          <span className="badge bg-success-subtle text-success border border-success-subtle">Online</span>
        </div>
      </div>
    </aside>
  );
}
