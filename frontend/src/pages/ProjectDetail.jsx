import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../utils/api';

function StatusBadge({ status }) {
  const map = { planning:'badge-blue','in-progress':'badge-yellow',completed:'badge-green','on-hold':'badge-gray',cancelled:'badge-red', todo:'badge-gray','review':'badge-blue',done:'badge-green', low:'badge-green',medium:'badge-yellow',high:'badge-red',critical:'badge-red' };
  return <span className={`badge ${map[status]||'badge-gray'}`}>{status}</span>;
}

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/tasks?project=${id}`),
      api.get(`/materials?project=${id}`)
    ]).then(([p, t, m]) => { setProject(p.data); setTasks(t.data); setMaterials(m.data); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loader">Loading…</div>;
  if (!project) return <div className="empty"><p>Project not found.</p></div>;

  const fmt = (n) => n >= 1e7 ? `₹${(n/1e7).toFixed(1)}Cr` : n >= 1e5 ? `₹${(n/1e5).toFixed(1)}L` : `₹${n?.toLocaleString()}`;
  const materialTotal = materials.reduce((s, m) => s + (m.totalCost || 0), 0);

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <Link to="/projects" className="btn btn-secondary btn-sm"><ArrowLeft size={14} /> Back to Projects</Link>
      </div>

      {/* Header */}
      <div className="card mb-4">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
          <div>
            <h1 style={{ fontFamily:'Barlow Condensed, sans-serif', fontSize:28, fontWeight:700, marginBottom:4 }}>{project.name}</h1>
            <div style={{ color:'var(--text3)', fontSize:14 }}>{project.client} · {project.location}</div>
            {project.description && <div style={{ color:'var(--text2)', fontSize:14, marginTop:8 }}>{project.description}</div>}
          </div>
          <StatusBadge status={project.status} />
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:16, marginTop:20 }}>
          {[
            ['Budget', fmt(project.budget)],
            ['Spent', fmt(project.spent)],
            ['Material Cost', fmt(materialTotal)],
            ['Start', project.startDate?.slice(0,10)],
            ['End', project.endDate?.slice(0,10)],
          ].map(([k,v]) => (
            <div key={k}>
              <div style={{ fontSize:11, color:'var(--text3)', textTransform:'uppercase', letterSpacing:1, marginBottom:4 }}>{k}</div>
              <div style={{ fontSize:16, fontWeight:600 }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop:20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'var(--text3)', marginBottom:6 }}>
            <span>Progress</span><span>{project.progress}%</span>
          </div>
          <div className="progress-bar" style={{ height:10 }}>
            <div className="progress-fill" style={{ width:`${project.progress}%` }} />
          </div>
        </div>
      </div>

      {/* Tasks */}
      <div className="card mb-4">
        <div className="card-title">Tasks ({tasks.length})</div>
        {tasks.length === 0 ? <div className="empty" style={{padding:'20px'}}><p>No tasks for this project.</p></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Title</th><th>Assigned To</th><th>Priority</th><th>Status</th><th>Due Date</th></tr></thead>
              <tbody>
                {tasks.map(t => (
                  <tr key={t._id}>
                    <td style={{ fontWeight:500 }}>{t.title}</td>
                    <td>{t.assignedTo?.name || '—'}</td>
                    <td><StatusBadge status={t.priority} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td style={{ color:'var(--text3)' }}>{t.dueDate?.slice(0,10) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Materials */}
      <div className="card">
        <div className="card-title">Materials ({materials.length})</div>
        {materials.length === 0 ? <div className="empty" style={{padding:'20px'}}><p>No materials tracked.</p></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Category</th><th>Qty</th><th>Unit Price</th><th>Total Cost</th><th>Status</th></tr></thead>
              <tbody>
                {materials.map(m => (
                  <tr key={m._id}>
                    <td style={{ fontWeight:500 }}>{m.name}</td>
                    <td style={{ textTransform:'capitalize' }}>{m.category}</td>
                    <td>{m.quantity} {m.unit}</td>
                    <td>₹{m.unitPrice?.toLocaleString()}</td>
                    <td style={{ color:'var(--accent)' }}>₹{m.totalCost?.toLocaleString()}</td>
                    <td><StatusBadge status={m.status} /></td>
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
