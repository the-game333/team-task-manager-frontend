import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

function ProjectModal({ onClose, onSave, allUsers }) {
  const [form, setForm] = useState({ name: '', description: '', members: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/projects', form);
      onSave(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating project');
    } finally {
      setLoading(false);
    }
  };

  const toggleMember = (id) => {
    setForm((f) => ({
      ...f,
      members: f.members.includes(id) ? f.members.filter((m) => m !== id) : [...f.members, id],
    }));
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">Create New Project</h2>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Project Name *</label>
            <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Add Members</label>
            <div style={{ maxHeight: 150, overflowY: 'auto', border: '1px solid #ddd', borderRadius: 8, padding: 10 }}>
              {allUsers.map((u) => (
                <label key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.members.includes(u._id)} onChange={() => toggleMember(u._id)} />
                  {u.name} <span style={{ color: '#888', fontSize: 12 }}>({u.email})</span>
                  <span className={`badge badge-${u.role}`}>{u.role}</span>
                </label>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Project'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/projects'), api.get('/users')])
      .then(([p, u]) => { setProjects(p.data); setUsers(u.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id, e) => {
    e.preventDefault();
    if (!window.confirm('Delete this project and all its tasks?')) return;
    await api.delete(`/projects/${id}`);
    setProjects((p) => p.filter((proj) => proj._id !== id));
  };

  if (loading) return <div className="loading">Loading projects...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Projects</h1>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Project</button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📁</div>
          <div className="empty-state-text">
            {user?.role === 'admin' ? 'No projects yet. Create one!' : 'No projects assigned to you yet.'}
          </div>
        </div>
      ) : (
        <div className="project-grid">
          {projects.map((project) => (
            <Link to={`/projects/${project._id}`} className="project-card" key={project._id}>
              <div className="project-name">{project.name}</div>
              <div className="project-desc">{project.description || 'No description'}</div>
              <div className="project-footer">
                <span style={{ fontSize: 12, color: '#888' }}>
                  👤 {project.owner?.name} · {project.members?.length} members
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className={`badge badge-${project.status === 'active' ? 'in-progress' : 'done'}`}>{project.status}</span>
                  {user?.role === 'admin' && (
                    <button className="btn btn-danger btn-sm" onClick={(e) => handleDelete(project._id, e)}>✕</button>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <ProjectModal
          allUsers={users.filter((u) => u._id !== user._id)}
          onClose={() => setShowModal(false)}
          onSave={(p) => { setProjects([p, ...projects]); setShowModal(false); }}
        />
      )}
    </div>
  );
}
