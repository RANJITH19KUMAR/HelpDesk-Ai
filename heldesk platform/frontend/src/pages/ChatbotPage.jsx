import React from 'react';
import Chatbot from '../components/Chatbot';

export default function ChatbotPage() {
  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Self-Service AI Assistant</h3>
        <p className="text-muted mb-0">
          Interactive troubleshooting assistant grounded strictly in verified enterprise knowledge articles via RAG.
        </p>
      </div>

      <div className="row g-4">
        {/* Main Chatbot Window */}
        <div className="col-12 col-lg-8">
          <Chatbot />
        </div>

        {/* Sidebar Info & Architecture Guide */}
        <div className="col-12 col-lg-4">
          <div className="card card-enterprise mb-4">
            <div className="card-enterprise-header">RAG Architecture Workflow</div>
            <div className="card-body p-4 small">
              <div className="d-flex align-items-start gap-3 mb-3">
                <span className="badge bg-primary rounded-circle px-2 py-1">1</span>
                <div>
                  <div className="fw-bold text-dark">User Query Intake</div>
                  <div className="text-muted">Natural language question entered by employee.</div>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-3">
                <span className="badge bg-primary rounded-circle px-2 py-1">2</span>
                <div>
                  <div className="fw-bold text-dark">Vector Embedding</div>
                  <div className="text-muted">Converted to 384-dimensional dense vector using Sentence Transformers.</div>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-3">
                <span className="badge bg-primary rounded-circle px-2 py-1">3</span>
                <div>
                  <div className="fw-bold text-dark">MongoDB Atlas Vector Search</div>
                  <div className="text-muted">Searches index using cosine similarity to retrieve top-3 relevant articles.</div>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-3">
                <span className="badge bg-primary rounded-circle px-2 py-1">4</span>
                <div>
                  <div className="fw-bold text-dark">Hugging Face LLM Grounding</div>
                  <div className="text-muted">LLM synthesizes response strictly from retrieved article context.</div>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3">
                <span className="badge bg-primary rounded-circle px-2 py-1">5</span>
                <div>
                  <div className="fw-bold text-dark">Zero Hallucination Guardrail</div>
                  <div className="text-muted">If no article matches, assistant offers support ticket creation.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card card-enterprise bg-light border-0">
            <div className="card-body p-3 small text-muted">
              <i className="bi bi-shield-lock-fill text-primary me-2"></i>
              <strong>Enterprise Safety:</strong> All chat interactions are logged in MongoDB <code className="text-dark">chat_history</code> collection for auditing and continuous service improvement.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
