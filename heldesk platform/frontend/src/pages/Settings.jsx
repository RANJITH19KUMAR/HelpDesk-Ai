import React, { useEffect, useState } from 'react';
import { checkHealth } from '../services/api';

const VECTOR_INDEX_DEFINITION = {
  fields: [
    {
      type: "vector",
      path: "embedding",
      numDimensions: 384,
      similarity: "cosine"
    }
  ]
};

export default function Settings() {
  const [health, setHealth] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch((err) => console.error('Health check failed:', err));
  }, []);

  const handleCopyVectorIndex = () => {
    navigator.clipboard.writeText(JSON.stringify(VECTOR_INDEX_DEFINITION, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ maxWidth: 950 }} className="mx-auto">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">System Settings & Configuration</h3>
        <p className="text-muted mb-0">
          Environment configuration, MongoDB Atlas vector index definitions, and external API integration status.
        </p>
      </div>

      {/* Integration Status Cards */}
      <div className="row g-3 mb-4">
        {/* MongoDB Atlas */}
        <div className="col-12 col-md-4">
          <div className="card card-enterprise h-100 p-3">
            <div className="d-flex align-items-center gap-2 mb-2">
              <i className="bi bi-database fs-4 text-primary"></i>
              <span className="fw-bold">MongoDB Atlas</span>
            </div>
            <div className="small text-muted mb-2">
              Status:{' '}
              <span className="badge bg-success-subtle text-success">
                {health?.database || 'Connected'}
              </span>
            </div>
            <small className="text-muted">
              Stores tickets, knowledge articles, embeddings, provisioning requests, and chat history.
            </small>
          </div>
        </div>

        {/* Hugging Face */}
        <div className="col-12 col-md-4">
          <div className="card card-enterprise h-100 p-3">
            <div className="d-flex align-items-center gap-2 mb-2">
              <i className="bi bi-robot fs-4 text-warning"></i>
              <span className="fw-bold">Hugging Face AI</span>
            </div>
            <div className="small text-muted mb-2">
              API Token:{' '}
              <span
                className={`badge ${
                  health?.ai_service?.huggingface_configured
                    ? 'bg-success-subtle text-success'
                    : 'bg-info-subtle text-info-emphasis'
                }`}
              >
                {health?.ai_service?.huggingface_configured ? 'Configured (Live API)' : 'Local Fallback Engine Active'}
              </span>
            </div>
            <small className="text-muted">
              Model: {health?.ai_service?.model || 'meta-llama/Llama-3.2-3B-Instruct'}
            </small>
          </div>
        </div>

        {/* ServiceNow */}
        <div className="col-12 col-md-4">
          <div className="card card-enterprise h-100 p-3">
            <div className="d-flex align-items-center gap-2 mb-2">
              <i className="bi bi-plug fs-4 text-success"></i>
              <span className="fw-bold">ServiceNow Integration</span>
            </div>
            <div className="small text-muted mb-2">
              Integration Mode:{' '}
              <span
                className={`badge ${
                  health?.servicenow_service?.is_configured
                    ? 'bg-success-subtle text-success'
                    : 'bg-warning-subtle text-warning-emphasis'
                }`}
              >
                {health?.servicenow_service?.mode || 'MOCK_INTEGRATION_MODE'}
              </span>
            </div>
            <small className="text-muted">
              Provides dual live/mock Table API synchronization for incident records.
            </small>
          </div>
        </div>
      </div>

      {/* MongoDB Atlas Vector Search Index Configuration Guide */}
      <div className="card card-enterprise mb-4">
        <div className="card-enterprise-header d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-vector-pen text-primary"></i>
            <span>MongoDB Atlas Vector Search Index Definition</span>
          </div>
          <button className="btn btn-sm btn-outline-primary" onClick={handleCopyVectorIndex}>
            <i className={`bi ${copied ? 'bi-check-lg text-success' : 'bi-clipboard'} me-1`}></i>
            {copied ? 'Copied!' : 'Copy JSON Definition'}
          </button>
        </div>
        <div className="card-body p-4">
          <p className="small text-muted mb-3">
            To enable native vector search in MongoDB Atlas: Navigate to your Atlas Cluster &gt;{' '}
            <strong>Atlas Search</strong> &gt; <strong>Create Search Index</strong> &gt; select{' '}
            <strong>Atlas Vector Search (JSON Editor)</strong> &gt; select database{' '}
            <code>ai_itsm_helpdesk</code> and collection <code>knowledge_articles</code>, then paste this definition:
          </p>

          <pre className="bg-dark text-light p-3 rounded small mb-3">
            {JSON.stringify(VECTOR_INDEX_DEFINITION, null, 2)}
          </pre>

          <div className="alert alert-secondary mb-0 small">
            <i className="bi bi-lightbulb-fill text-warning me-1"></i>
            <strong>Seamless Fallback Notice:</strong> If running locally or before creating the Atlas index, the application automatically computes vector cosine similarity in-memory over stored embeddings. Zero runtime errors occur!
          </div>
        </div>
      </div>

      {/* Environment Variables Reference */}
      <div className="card card-enterprise">
        <div className="card-enterprise-header">Environment Variables Reference (.env)</div>
        <div className="card-body p-4">
          <p className="small text-muted mb-3">
            To switch from Mock Mode to live production external APIs, update <code>backend/.env</code>:
          </p>
          <pre className="bg-light p-3 rounded border font-monospace small text-dark mb-0">
{`# MongoDB Atlas Connection URI
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=ai_itsm_helpdesk

# Hugging Face Access Token
# Get free token: https://huggingface.co/settings/tokens
HUGGINGFACE_API_KEY=hf_your_token_here
HUGGINGFACE_MODEL=meta-llama/Llama-3.2-3B-Instruct

# ServiceNow Developer Instance
# Register free developer instance at: https://developer.servicenow.com
SERVICENOW_INSTANCE_URL=https://devXXXXX.service-now.com
SERVICENOW_USERNAME=admin
SERVICENOW_PASSWORD=your_instance_password
SERVICENOW_MOCK_MODE=false`}
          </pre>
        </div>
      </div>
    </div>
  );
}
