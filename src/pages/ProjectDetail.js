import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

function TaskModal({ projectId, members, onClose, onSave, editTask }) {
  const { user } = useAuth();
  const [form, setForm] = useState(
    editTask || { title: '', description: '', assignedTo: '', status: 'todo', priority: 'medium', dueDate: '' }
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = { ...form, project: projectId };
      if (!payload.assignedTo) delete payload.assignedTo;
      if (!payload.dueDate) delete payload.dueDate;

      const { data } = editTask
        ? await api.put(`/tasks/${editTask._id}`, payload)
        : await api.post('/tasks', payload);
      onSave(data, !!editTask);
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">{editTask ? 'Edit Task' : 'Create Task'}</h2>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-control" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Assign To</label>
              <select className="form-control" value={form.assignedTo?._id || form.assignedTo || ''} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                <option value="">Unassigned</option>
                {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input className="form-control" type="date" value={form.dueDate ? form.dueDate.slice(0, 10) : ''}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    Promise.all([api.get(`/projects/${id}`), api.get(`/tasks?project=${id}`)])
      .then(([p, t]) => { setProject(p.data); setTasks(t.data); })
      .catch(() => navigate('/projects'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveTask = (task, isEdit) => {
    if (isEdit) setTasks((t) => t.map((x) => x._id === task._id ? task : x));
    else setTasks((t) => [task, ...t]);
    setShowModal(false);
    setEditTask(null);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    setTasks((t) => t.filter((x) => x._id !== taskId));
  };

  const handleStatusChange = async (task, status) => {
    const { data } = await api.put(`/tasks/${task._id}`, { status });
    setTasks((t) => t.map((x) => x._id === task._id ? data : x));
  };

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  if (loading) return <div className="loading">Loading project...</div>;

  const allMembers = project ? [project.owner, ...project.members] : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/projects')} style={{ marginBottom: 8 }}>← Back</button>
          <h1 className="page-title">{project?.name}</h1>
          {project?.description && <p style={{ color: '#888', marginTop: 4 }}>{project.description}</p>}
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>+ Add Task</button>
      </div>

      {/* Members */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 600, marginBottom: 10 }}>Team Members ({allMembers.length})</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {allMembers.map((m) => m && (
            <div key={m._id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f5f5ff', padding: '6px 12px', borderRadius: 20 }}>
              <div style={{ width: 24, height: 24, background: '#6c63ff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 700 }}>
                {m.name?.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: 13 }}>{m.name}</span>
              {m._id === project?.owner?._id && <span className="badge badge-admin" style={{ fontSize: 9 }}>Owner</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['all', 'todo', 'in-progress', 'done'].map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', color: '#888', fontSize: 13, alignSelf: 'center' }}>
          {filtered.length} task{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✅</div>
          <div className="empty-state-text">{filter === 'all' ? 'No tasks yet.' : `No ${filter} tasks.`}</div>
        </div>
      ) : (
        <div className="task-list">
          {filtered.map((task) => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
            return (
              <div key={task._id} className="task-item" style={{ borderLeft: isOverdue ? '3px solid #ff4757' : '3px solid transparent' }}>
                <div style={{ flex: 1 }}>
                  <div className="task-title">{task.title}</div>
                  {task.description && <div className="task-meta">{task.description}</div>}
                  <div className="task-meta" style={{ marginTop: 4 }}>
                    {task.assignedTo ? `👤 ${task.assignedTo.name}` : '👤 Unassigned'}
                    {task.dueDate && <span style={{ color: isOverdue ? '#ff4757' : '#888' }}> · {isOverdue ? '⚠️ Overdue: ' : 'Due: '}{new Date(task.dueDate).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  <select
                    className="form-control"
                    style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                    value={task.status}
                    onChange={(e) => handleStatusChange(task, e.target.value)}
                  >
                    <option value="todo">Todo</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                  <button className="btn btn-outline btn-sm" onClick={() => { setEditTask(task); setShowModal(true); }}>✏️</button>
                  {(task.createdBy?._id === user?._id || user?.role === 'admin') && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteTask(task._id)}>✕</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <TaskModal
          projectId={id}
          members={allMembers.filter(Boolean)}
          editTask={editTask}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          onSave={handleSaveTask}
        />
      )}
    </div>
  );
}
