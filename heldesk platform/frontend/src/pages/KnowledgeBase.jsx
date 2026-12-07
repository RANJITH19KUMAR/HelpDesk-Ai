import React, { useState, useEffect } from 'react';
import {
  getKnowledgeArticles,
  createKnowledgeArticle,
  updateKnowledgeArticle,
  deleteKnowledgeArticle,
  searchKnowledge,
} from '../services/api';

const CATEGORIES = ['All', 'Network', 'Hardware', 'Software', 'Access', 'Email', 'General'];

export default function KnowledgeBase({ currentRole }) {
  const isAdmin = currentRole === 'Admin';

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isVectorSearch, setIsVectorSearch] = useState(false);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [modalForm, setModalForm] = useState({
    title: '',
    category: 'Network',
    description: '',
    solution_steps: '',
  });
  const [saving, setSaving] = useState(false);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      if (isVectorSearch && searchQuery.trim()) {
        const results = await searchKnowledge(searchQuery.trim(), 10);
        setArticles(results);
      } else {
        const data = await getKnowledgeArticles({
          category: category !== 'All' ? category : undefined,
          search: searchQuery.trim() || undefined,
        });
        setArticles(data);
      }
    } catch (err) {
      console.error('Failed to fetch articles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [category, isVectorSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchArticles();
  };

  const handleOpenAdd = () => {
    setEditingArticle(null);
    setModalForm({
      title: '',
      category: 'Network',
      description: '',
      solution_steps: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (art) => {
    setEditingArticle(art);
    setModalForm({
      title: art.title,
      category: art.category,
      description: art.description,
      solution_steps: art.solution_steps,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this knowledge article?')) {
      try {
        await deleteKnowledgeArticle(id);
        fetchArticles();
      } catch (err) {
        alert('Failed to delete article: ' + err.message);
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!modalForm.title || !modalForm.description || !modalForm.solution_steps) {
      alert('Please fill in all fields.');
      return;
    }

    setSaving(true);
    try {
      if (editingArticle) {
        await updateKnowledgeArticle(editingArticle.id, modalForm);
      } else {
        await createKnowledgeArticle(modalForm);
      }
      setShowModal(false);
      fetchArticles();
    } catch (err) {
      alert('Error saving article: ' + (err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-3">
        <div>
          <h3 className="fw-bold mb-1">Knowledge Management Base</h3>
          <p className="text-muted mb-0">
            Standard Operating Procedures (SOP) with automated 384-dimensional vector embedding indexing.
          </p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={fetchArticles}>
            <i className="bi bi-arrow-clockwise me-1"></i> Refresh
          </button>
          <button className="btn btn-primary-blue btn-sm" onClick={handleOpenAdd}>
            <i className="bi bi-plus-lg me-1"></i> Add Article
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="card card-enterprise mb-4">
        <div className="card-body p-3">
          <div className="row g-3 align-items-center">
            {/* Search Input */}
            <div className="col-12 col-md-6">
              <form onSubmit={handleSearchSubmit} className="input-group input-group-sm">
                <input
                  type="text"
                  className="form-control"
                  placeholder={
                    isVectorSearch
                      ? 'Semantic query (e.g. Wi-Fi drops or Outlook crashing)...'
                      : 'Search article title or solution...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button className="btn btn-primary-blue" type="submit">
                  <i className="bi bi-search me-1"></i> Search
                </button>
              </form>
            </div>

            {/* Vector Search Toggle */}
            <div className="col-6 col-md-3">
              <div className="form-check form-switch small">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="vectorToggle"
                  checked={isVectorSearch}
                  onChange={(e) => setIsVectorSearch(e.target.checked)}
                />
                <label className="form-check-label fw-semibold text-secondary" htmlFor="vectorToggle">
                  <i className="bi bi-cpu me-1 text-primary"></i> Vector Similarity
                </label>
              </div>
            </div>

            {/* Category Dropdown */}
            <div className="col-6 col-md-3">
              <select
                className="form-select form-select-sm"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isVectorSearch}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted small mt-2">Loading knowledge articles...</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="card card-enterprise text-center py-5 text-muted">
          <i className="bi bi-journal-x fs-1 mb-2 text-secondary"></i>
          <h5>No knowledge articles matched</h5>
          <p className="small mb-3">Try clearing search filters or add a new article.</p>
          <div>
            <button className="btn btn-primary-blue btn-sm" onClick={handleOpenAdd}>
              <i className="bi bi-plus-lg me-1"></i> Create First Article
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {articles.map((art) => (
            <div key={art.id || art.article_id} className="col-12 col-lg-6">
              <div className="card card-enterprise h-100 shadow-sm">
                <div className="card-enterprise-header d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="badge bg-light text-primary border font-monospace">
                      {art.article_id}
                    </span>
                    <span className="badge bg-secondary-subtle text-secondary">{art.category}</span>
                  </div>
                  {art.similarity_score !== undefined && (
                    <span className="badge bg-success-subtle text-success border border-success-subtle small">
                      Match: {(art.similarity_score * 100).toFixed(1)}%
                    </span>
                  )}
                </div>

                <div className="card-body p-4 d-flex flex-column">
                  <h5 className="fw-bold text-dark mb-2">{art.title}</h5>
                  <p className="text-muted small mb-3">{art.description}</p>

                  <div className="bg-light p-3 rounded border small flex-grow-1">
                    <span className="fw-semibold text-secondary d-block mb-1">
                      <i className="bi bi-list-check me-1 text-primary"></i> Solution Steps:
                    </span>
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{art.solution_steps}</div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between pt-3 mt-3 border-top">
                    <small className="text-muted">Updated: {art.updated_at?.slice(0, 10)}</small>
                    <div className="btn-group btn-group-sm">
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => handleOpenEdit(art)}
                        title="Edit Article"
                      >
                        <i className="bi bi-pencil"></i> Edit
                      </button>
                      {isAdmin && (
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleDelete(art.id)}
                          title="Delete Article"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Article Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {editingArticle ? `Edit Article (${editingArticle.article_id})` : 'Create Knowledge Base Article'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSave}>
                <div className="modal-body">
                  <div className="alert alert-info py-2 small d-flex align-items-center">
                    <i className="bi bi-info-circle-fill fs-5 me-2"></i>
                    <span>
                      Saving this article will automatically compute a dense 384-dimensional vector embedding for Atlas Vector Search.
                    </span>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-12 col-md-8">
                      <label className="form-label fw-semibold small">Article Title *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Wi-Fi Troubleshooting Guide"
                        value={modalForm.title}
                        onChange={(e) => setModalForm({ ...modalForm, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label fw-semibold small">Category *</label>
                      <select
                        className="form-select"
                        value={modalForm.category}
                        onChange={(e) => setModalForm({ ...modalForm, category: e.target.value })}
                        required
                      >
                        <option value="Network">Network</option>
                        <option value="Hardware">Hardware</option>
                        <option value="Software">Software</option>
                        <option value="Access">Access</option>
                        <option value="Email">Email</option>
                        <option value="General">General</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Description / Summary *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Brief summary of what this article covers..."
                      value={modalForm.description}
                      onChange={(e) => setModalForm({ ...modalForm, description: e.target.value })}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Solution Steps *</label>
                    <textarea
                      className="form-control"
                      rows={6}
                      placeholder="1. Step one...&#10;2. Step two...&#10;3. Step three..."
                      value={modalForm.solution_steps}
                      onChange={(e) => setModalForm({ ...modalForm, solution_steps: e.target.value })}
                      required
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-light border btn-sm" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary-blue btn-sm px-4" disabled={saving}>
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                        Generating Embedding & Saving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-lg me-1"></i> Save Article
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
