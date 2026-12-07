import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { aiResolve, runSelfHealAction } from '../services/api';

const QUICK_PROBLEMS = [
  'My Wi-Fi connection is not working.',
  'Outlook application is not opening or freezing.',
  'Office printer is showing offline status.',
  'Corporate VPN connection times out when connecting.',
  'Second monitor not detected through docking station.',
];

export default function Resolution() {
  const navigate = useNavigate();

  const [problemInput, setProblemInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [resolutionResult, setResolutionResult] = useState(null);
  const [healingLoading, setHealingLoading] = useState(false);
  const [healResult, setHealResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const handleResolve = async (textToUse) => {
    const text = textToUse || problemInput;
    if (!text.trim()) {
      alert('Please enter an IT problem first.');
      return;
    }

    setLoading(true);
    setHealResult(null);
    setStatusMessage(null);

    try {
      const data = await aiResolve(text);
      setResolutionResult(data);
    } catch (err) {
      console.error('AI resolution error:', err);
      alert('Error fetching resolution: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleMarkResolved = async () => {
    if (!resolutionResult) return;
    setHealingLoading(true);
    try {
      const res = await runSelfHealAction(resolutionResult.problem);
      setHealResult(res);
      setStatusMessage({
        type: 'success',
        text: 'Issue successfully resolved via Automated Self-Heal remediation agent!',
      });
    } catch (err) {
      console.error('Self-healing error:', err);
    } finally {
      setHealingLoading(false);
    }
  };

  const handleCreateTicketRedirect = () => {
    navigate('/create-ticket');
  };

  return (
    <div style={{ maxWidth: 950 }} className="mx-auto">
      {/* Header */}
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Auto Resolution & Self-Heal Agent</h3>
        <p className="text-muted mb-0">
          Describe any IT issue. Our AI searches knowledge articles using Vector Similarity Search, aggregates context, and synthesizes step-by-step troubleshooting actions.
        </p>
      </div>

      {/* Input Card */}
      <div className="card card-enterprise mb-4 shadow-sm">
        <div className="card-enterprise-header">Describe Your IT Problem</div>
        <div className="card-body p-4">
          <div className="mb-3">
            <textarea
              className="form-control"
              rows={3}
              placeholder="e.g. My Wi-Fi connection is not working or keeps dropping every 5 minutes..."
              value={problemInput}
              onChange={(e) => setProblemInput(e.target.value)}
              disabled={loading}
            ></textarea>
          </div>

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            {/* Quick Chips */}
            <div className="d-flex flex-wrap align-items-center gap-1">
              <span className="small text-muted me-1">Try example:</span>
              {QUICK_PROBLEMS.map((prob, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn btn-sm btn-light border text-secondary"
                  style={{ fontSize: '0.78rem' }}
                  onClick={() => {
                    setProblemInput(prob);
                    handleResolve(prob);
                  }}
                  disabled={loading}
                >
                  {prob}
                </button>
              ))}
            </div>

            <button
              className="btn btn-primary-blue btn-sm px-4 ms-auto"
              onClick={() => handleResolve()}
              disabled={loading || !problemInput.trim()}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                  Searching & Generating...
                </>
              ) : (
                <>
                  <i className="bi bi-shield-check me-1"></i> Analyze & Resolve
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Resolution Output Card */}
      {resolutionResult && (
        <div className="card card-enterprise mb-4 shadow-sm">
          <div className="card-enterprise-header d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-success-subtle text-success p-2 rounded-circle">
                <i className="bi bi-lightbulb fs-5"></i>
              </span>
              <span className="fw-bold">AI Suggested Solution</span>
            </div>
            <span className="badge bg-light text-secondary border small">
              {resolutionResult.model_used}
            </span>
          </div>

          <div className="card-body p-4">
            {/* Resolution text */}
            <div
              className="p-3 bg-light rounded border text-dark mb-4"
              style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}
            >
              {resolutionResult.solution}
            </div>

            {/* Sources Found */}
            {resolutionResult.sources && resolutionResult.sources.length > 0 && (
              <div className="mb-4">
                <span className="small text-muted fw-semibold">
                  <i className="bi bi-journal-bookmark me-1 text-primary"></i> Grounded in Knowledge Articles:
                </span>
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {resolutionResult.sources.map((src, i) => (
                    <span key={i} className="badge bg-primary-subtle text-primary border px-2 py-1">
                      {src}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Resolution Status Banner */}
            {statusMessage && (
              <div className={`alert alert-${statusMessage.type} d-flex align-items-center mb-4`}>
                <i className="bi bi-check-circle-fill fs-5 me-2"></i>
                <div>{statusMessage.text}</div>
              </div>
            )}

            {/* Simulated Self-Heal Step Logs */}
            {healResult && (
              <div className="p-3 bg-dark text-white rounded mb-4 font-monospace small">
                <div className="text-success fw-bold mb-2">
                  <i className="bi bi-terminal me-2"></i>
                  [Self-Heal Diagnostic Logs - Simulated Sandbox]
                </div>
                {healResult.steps.map((st, i) => (
                  <div key={i} className="text-light">
                    &gt; {st}
                  </div>
                ))}
                <div className="text-success mt-2">✓ Status: {healResult.status}</div>
              </div>
            )}

            {/* Action Buttons Required by Assessment */}
            <div className="pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
              <span className="small text-muted">Did these troubleshooting steps fix your issue?</span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-success btn-sm px-3"
                  onClick={handleMarkResolved}
                  disabled={healingLoading || healResult !== null}
                >
                  {healingLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                      Applying Self-Heal Fix...
                    </>
                  ) : healResult ? (
                    <>
                      <i className="bi bi-check-all me-1"></i> Resolved & Self-Healed
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check2-circle me-1"></i> Mark as Resolved
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm px-3"
                  onClick={handleCreateTicketRedirect}
                >
                  <i className="bi bi-ticket-detailed me-1"></i> Create Support Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
