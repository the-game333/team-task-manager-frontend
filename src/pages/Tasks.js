import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/tasks')
      .then(({ data }) => setTasks(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (task, status) => {
    const { data } = await api.put(`/tasks/${task._id}`, { status });
    setTasks((t) => t.map((x) => x._id === task._id ? data : x));
  };

  const filtered = filter === 'all' ? tasks : filter === 'overdue'
    ? tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done')
    : tasks.filter((t) => t.status === filter);

  if (loading) return <div className="loading">Loading tasks...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Tasks</h1>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', 'todo', 'in-progress', 'done', 'overdue'].map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilter(f)}>
            {f === 'overdue' ? '⚠️ Overdue' : f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✅</div>
          <div className="empty-state-text">
            {filter === 'all' ? 'No tasks assigned to you.' : `No ${filter} tasks.`}
          </div>
        </div>
      ) : (
        <div className="task-list">
          {filtered.map((task) => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
            return (
              <div key={task._id} className="task-item" style={{ borderLeft: isOverdue ? '3px solid #ff4757' : '3px solid transparent' }}>
                <div style={{ flex: 1 }}>
                  <div className="task-title">{task.title}</div>
                  <div className="task-meta">
                    <Link to={`/projects/${task.project?._id}`} style={{ color: '#6c63ff', textDecoration: 'none' }}>{task.project?.name}</Link>
                    {task.dueDate && <span style={{ color: isOverdue ? '#ff4757' : '#888' }}> · {isOverdue ? '⚠️ Overdue ' : 'Due '}{new Date(task.dueDate).toLocaleDateString()}</span>}
                  </div>
                </div>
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
