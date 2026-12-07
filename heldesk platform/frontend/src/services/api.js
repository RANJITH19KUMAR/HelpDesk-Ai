import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Dashboard
export const getDashboardStats = async () => {
  const res = await client.get('/api/dashboard/stats');
  return res.data;
};

// Tickets
export const getTickets = async (params = {}) => {
  const res = await client.get('/api/tickets', { params });
  return res.data;
};

export const getTicket = async (id) => {
  const res = await client.get(`/api/tickets/${id}`);
  return res.data;
};

export const createTicket = async (data) => {
  const res = await client.post('/api/tickets', data);
  return res.data;
};

export const updateTicket = async (id, data) => {
  const res = await client.put(`/api/tickets/${id}`, data);
  return res.data;
};

export const deleteTicket = async (id) => {
  const res = await client.delete(`/api/tickets/${id}`);
  return res.data;
};

// Knowledge Base
export const getKnowledgeArticles = async (params = {}) => {
  const res = await client.get('/api/knowledge', { params });
  return res.data;
};

export const getKnowledgeArticle = async (id) => {
  const res = await client.get(`/api/knowledge/${id}`);
  return res.data;
};

export const createKnowledgeArticle = async (data) => {
  const res = await client.post('/api/knowledge', data);
  return res.data;
};

export const updateKnowledgeArticle = async (id, data) => {
  const res = await client.put(`/api/knowledge/${id}`, data);
  return res.data;
};

export const deleteKnowledgeArticle = async (id) => {
  const res = await client.delete(`/api/knowledge/${id}`);
  return res.data;
};

export const searchKnowledge = async (query, limit = 5) => {
  const res = await client.post('/api/knowledge/search', { query, limit });
  return res.data;
};

// AI Classification & Auto-Resolution
export const aiClassify = async (title, description) => {
  const res = await client.post('/api/ai/classify', { title, description });
  return res.data;
};

export const aiResolve = async (problem) => {
  const res = await client.post('/api/ai/resolve', { problem });
  return res.data;
};

export const runSelfHealAction = async (problem, action_type = 'network_reset') => {
  const res = await client.post('/api/ai/self-heal-action', { problem, action_type });
  return res.data;
};

// AI Chatbot
export const sendChatMessage = async (message, session_id = 'default-session') => {
  const res = await client.post('/api/chat', { message, session_id });
  return res.data;
};

export const getChatHistory = async (session_id = 'default-session') => {
  const res = await client.get('/api/chat/history', { params: { session_id } });
  return res.data;
};

export const clearChatHistory = async (session_id = 'default-session') => {
  const res = await client.delete('/api/chat/history', { params: { session_id } });
  return res.data;
};

// Software Provisioning
export const getSoftwareRequests = async (status) => {
  const res = await client.get('/api/provisioning', { params: { status } });
  return res.data;
};

export const createSoftwareRequest = async (data) => {
  const res = await client.post('/api/provisioning', data);
  return res.data;
};

export const approveSoftwareRequest = async (id) => {
  const res = await client.put(`/api/provisioning/${id}/approve`);
  return res.data;
};

export const rejectSoftwareRequest = async (id, reason) => {
  const res = await client.put(`/api/provisioning/${id}/reject`, null, { params: { reason } });
  return res.data;
};

// Health Check
export const checkHealth = async () => {
  const res = await client.get('/api/health');
  return res.data;
};

export default client;
