import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Pages
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import CreateTicket from './pages/CreateTicket';
import Resolution from './pages/Resolution';
import KnowledgeBase from './pages/KnowledgeBase';
import ChatbotPage from './pages/ChatbotPage';
import Provisioning from './pages/Provisioning';
import Settings from './pages/Settings';

export default function App() {
  const [currentRole, setCurrentRole] = useState('Admin'); // 'Employee' or 'Admin'

  return (
    <Router>
      <div className="app-container">
        {/* Navy Blue Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="main-wrapper">
          <Navbar currentRole={currentRole} setCurrentRole={setCurrentRole} />

          <main className="content-area">
            <Routes>
              <Route path="/" element={<Dashboard currentRole={currentRole} />} />
              <Route path="/tickets" element={<Tickets currentRole={currentRole} />} />
              <Route path="/create-ticket" element={<CreateTicket currentRole={currentRole} />} />
              <Route path="/resolution" element={<Resolution currentRole={currentRole} />} />
              <Route path="/knowledge" element={<KnowledgeBase currentRole={currentRole} />} />
              <Route path="/chatbot" element={<ChatbotPage currentRole={currentRole} />} />
              <Route path="/provisioning" element={<Provisioning currentRole={currentRole} />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
