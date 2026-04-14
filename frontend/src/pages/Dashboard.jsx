import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/projects')])
      .then(([s, p]) => { setStats(s.data); setProjects(p.data.slice(0, 5)); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Loading dashboard…</div>;

  const projectStatusData = stats ? [
    { name: 'Planning', value: stats.projects.planning },
    { name: 'In Progress', value: stats.projects.inProgress },
    { name: 'Completed', value: stats.projects.completed },
    { name: 'On Hold', value: stats.projects.onHold },
  ] : [];

  const taskData = stats ? [
    { name: 'To Do', count: stats.tasks.todo },
    { name: 'In Progress', count: stats.tasks.inProgress },
    { name: 'Done', count: stats.tasks.done },
  ] : [];

  const fmt = (n) => n >= 1e7 ? `₹${(n/1e7).toFixed(1)}Cr` : n >= 1e5 ? `₹${(n/1e5).toFixed(1)}L` : `₹${n}`;

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card" style={{ '--accent-color': '#f59e0b' }}>
          <div className="stat-label">Total Projects</div>
          <div className="stat-value">{stats?.projects.total ?? 0}</div>
          <div className="stat-sub">{stats?.projects.inProgress} active</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': '#3b82f6' }}>
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value">{stats?.tasks.total ?? 0}</div>
          <div className="stat-sub">{stats?.tasks.done} completed</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': '#10b981' }}>
          <div className="stat-label">Workers</div>
          <div className="stat-value">{stats?.workers.total ?? 0}</div>
          <div className="stat-sub">{stats?.workers.available} available</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': '#ef4444' }}>
          <div className="stat-label">Total Budget</div>
          <div className="stat-value" style={{ fontSize: 24 }}>{fmt(stats?.budget.total ?? 0)}</div>
          <div className="stat-sub">{fmt(stats?.budget.spent ?? 0)} spent</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-title">Project Status</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={projectStatusData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}>
                {projectStatusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#181c24', border: '1px solid #2a3040', borderRadius: 6 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title">Task Overview</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={taskData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#556070', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#556070', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#181c24', border: '1px solid #2a3040', borderRadius: 6 }} />
              <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="card mt-4">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>Recent Projects</div>
          <Link to="/projects" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {projects.length === 0 ? (
          <div className="empty"><p>No projects yet. <Link to="/projects">Create one</Link></p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Name</th><th>Client</th><th>Status</th><th>Progress</th><th>Budget</th>
              </tr></thead>
              <tbody>
                {projects.map(p => (
                  <tr key={p._id}>
                    <td><Link to={`/projects/${p._id}`} style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>{p.name}</Link></td>
                    <td>{p.client}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 80 }}>
                          <div className="progress-fill" style={{ width: `${p.progress}%` }} />
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--text3)' }}>{p.progress}%</span>
                      </div>
                    </td>
                    <td>{fmt(p.budget)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = { planning: 'badge-blue', 'in-progress': 'badge-yellow', completed: 'badge-green', 'on-hold': 'badge-gray', cancelled: 'badge-red' };
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>;
}
