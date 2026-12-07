import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { sendChatMessage, getChatHistory, clearChatHistory } from '../services/api';

const QUICK_PROMPTS = [
  'My Outlook application is not opening.',
  'How do I connect to the corporate VPN from home?',
  'Office printer is showing offline status.',
  'How do I reset my domain password?',
];

export default function Chatbot() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const loadHistory = async () => {
    try {
      const history = await getChatHistory();
      if (history && history.length > 0) {
        const formatted = [];
        history.forEach((h) => {
          formatted.push({ sender: 'user', text: h.user_message, time: h.created_at });
          formatted.push({
            sender: 'ai',
            text: h.ai_response,
            sources: h.sources,
            model_used: h.model_used,
            time: h.created_at,
          });
        });
        setMessages(formatted);
      } else {
        // Welcome message
        setMessages([
          {
            sender: 'ai',
            text: "Hello! I am your AI-ITSM Virtual Assistant. You can ask me how to resolve IT problems, troubleshoot hardware/software, or inquire about IT policies. How can I help you today?",
            sources: [],
            time: new Date().toISOString(),
          },
        ]);
      }
    } catch (e) {
      console.error('Failed to load chat history:', e);
    }
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim() || loading) return;

    const userMsg = { sender: 'user', text, time: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const res = await sendChatMessage(text);
      const aiMsg = {
        sender: 'ai',
        text: res.answer,
        sources: res.sources || [],
        model_used: res.model_used,
        can_create_ticket: res.can_create_ticket,
        time: res.created_at || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Sorry, I encountered an error connecting to the AI service. Please verify your backend server.',
          isError: true,
          time: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (window.confirm('Are you sure you want to clear chat history?')) {
      await clearChatHistory();
      setMessages([
        {
          sender: 'ai',
          text: 'Conversation history cleared. How can I help you today?',
          sources: [],
          time: new Date().toISOString(),
        },
      ]);
    }
  };

  return (
    <div className="chat-window">
      {/* Header */}
      <div className="card-enterprise-header d-flex align-items-center justify-content-between bg-white">
        <div className="d-flex align-items-center gap-2">
          <div className="p-2 bg-primary-subtle text-primary rounded-circle">
            <i className="bi bi-robot fs-5"></i>
          </div>
          <div>
            <div className="fw-bold">ITSM AI Virtual Assistant</div>
            <div className="text-muted small">Powered by RAG & Knowledge Base Vector Search</div>
          </div>
        </div>
        <button className="btn btn-sm btn-outline-secondary" onClick={handleClear} title="Clear conversation">
          <i className="bi bi-arrow-counterclockwise me-1"></i> Clear Chat
        </button>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`chat-bubble ${m.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
          >
            <div className="d-flex align-items-center justify-content-between mb-1">
              <span className="fw-semibold small" style={{ opacity: 0.85 }}>
                {m.sender === 'user' ? 'You' : 'AI Helpdesk Agent'}
              </span>
              {m.model_used && (
                <span className="badge bg-light text-secondary border small ms-2" style={{ fontSize: '0.7rem' }}>
                  {m.model_used}
                </span>
              )}
            </div>

            <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>

            {/* RAG Sources Citation */}
            {m.sources && m.sources.length > 0 && (
              <div className="mt-2 pt-2 border-top border-light-subtle">
                <span className="small text-muted fw-semibold">
                  <i className="bi bi-journal-bookmark me-1 text-primary"></i> Grounded KB Sources:
                </span>
                <div className="d-flex flex-wrap gap-1 mt-1">
                  {m.sources.map((src, i) => (
                    <span key={i} className="badge bg-light text-primary border small">
                      {src}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Ticket CTA if issue isn't resolved */}
            {m.sender === 'ai' && (
              <div className="mt-3 pt-2 border-top border-light-subtle d-flex align-items-center justify-content-between">
                <small className="text-muted">Need human assistance?</small>
                <button
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => navigate('/create-ticket')}
                >
                  <i className="bi bi-plus-circle me-1"></i> Create Support Ticket
                </button>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="chat-bubble chat-bubble-ai">
            <div className="d-flex align-items-center gap-2 text-muted">
              <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
              <span>Searching Knowledge Base & generating grounded response...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-3 pt-2 pb-1 bg-white border-top">
        <div className="small text-muted mb-1">Frequently Asked Questions:</div>
        <div className="d-flex flex-wrap gap-1">
          {QUICK_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              className="btn btn-sm btn-light border text-secondary"
              style={{ fontSize: '0.78rem' }}
              onClick={() => handleSend(prompt)}
              disabled={loading}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="d-flex gap-2"
        >
          <input
            type="text"
            className="form-control"
            placeholder="Type your IT issue or question (e.g. My Wi-Fi is disconnecting)..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary-blue px-4" disabled={loading || !inputText.trim()}>
            {loading ? (
              <span className="spinner-border spinner-border-sm" role="status"></span>
            ) : (
              <>
                <i className="bi bi-send me-1"></i> Send
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
