import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import api from '../utils/api';

const EMPTY = { name:'', description:'', location:'', client:'', budget:'', startDate:'', endDate:'', status:'planning', progress:0 };

function StatusBadge({ status }) {
  const map = { planning:'badge-blue','in-progress':'badge-yellow',completed:'badge-green','on-hold':'badge-gray',cancelled:'badge-red' };
  return <span className={`badge ${map[status]||'badge-gray'}`}>{status}</span>;
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/projects').then(r => { setProjects(r.data); setFiltered(r.data); }).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(projects.filter(p => p.name.toLowerCase().includes(q) || p.client.toLowerCase().includes(q) || p.location.toLowerCase().includes(q)));
  }, [search, projects]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (p, e) => {
    e.preventDefault();
    setEditing(p._id);
    setForm({ ...p, startDate: p.startDate?.slice(0,10), endDate: p.endDate?.slice(0,10), budget: p.budget });
    setModal(true);
  };

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await api.put(`/projects/${editing}`, form); toast.success('Project updated'); }
      else { await api.post('/projects', form); toast.success('Project created'); }
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const del = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await api.delete(`/projects/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const fmt = (n) => n >= 1e7 ? `₹${(n/1e7).toFixed(1)}Cr` : n >= 1e5 ? `₹${(n/1e5).toFixed(1)}L` : `₹${n?.toLocaleString()}`;

  if (loading) return <div className="loader">Loading projects…</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Projects ({filtered.length})</div>
        <div className="flex items-center gap-3">
          <div className="search-box">
            <Search size={14} color="var(--text3)" />
            <input placeholder="Search projects…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> New Project</button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty"><p>No projects found.</p></div>
      ) : (
        <div className="grid-2">
          {filtered.map(p => (
            <Link key={p._id} to={`/projects/${p._id}`} className="project-card">
              <div className="project-card-header">
                <div>
                  <div className="project-card-name">{p.name}</div>
                  <div className="project-card-client">{p.client} · {p.location}</div>
                </div>
                <div className="flex gap-2" onClick={e => e.preventDefault()}>
                  <StatusBadge status={p.status} />
                  <button className="btn btn-sm btn-secondary" style={{padding:'4px 8px'}} onClick={e => openEdit(p, e)}><Pencil size={13} /></button>
                  <button className="btn btn-sm btn-danger" style={{padding:'4px 8px'}} onClick={e => { e.preventDefault(); del(p._id, p.name); }}><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="progress-bar" style={{ marginTop: 12 }}>
                <div className="progress-fill" style={{ width: `${p.progress}%` }} />
              </div>
              <div className="project-card-meta">
                <span>📅 {p.startDate?.slice(0,10)} → {p.endDate?.slice(0,10)}</span>
                <span>💰 {fmt(p.budget)}</span>
                <span>📊 {p.progress}%</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <div className="modal-title">{editing ? 'Edit Project' : 'New Project'}</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setModal(false)}><X size={14} /></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-group"><label>Project Name *</label><input name="name" value={form.name} onChange={handle} required /></div>
              <div className="form-row">
                <div className="form-group"><label>Client *</label><input name="client" value={form.client} onChange={handle} required /></div>
                <div className="form-group"><label>Location *</label><input name="location" value={form.location} onChange={handle} required /></div>
              </div>
              <div className="form-group"><label>Description</label><textarea name="description" value={form.description} onChange={handle} /></div>
              <div className="form-row">
                <div className="form-group"><label>Budget (₹) *</label><input name="budget" type="number" value={form.budget} onChange={handle} required /></div>
                <div className="form-group"><label>Status</label>
                  <select name="status" value={form.status} onChange={handle}>
                    <option value="planning">Planning</option>
                    <option value="in-progress">In Progress</option>
                    <option value="on-hold">On Hold</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Start Date *</label><input name="startDate" type="date" value={form.startDate} onChange={handle} required /></div>
                <div className="form-group"><label>End Date *</label><input name="endDate" type="date" value={form.endDate} onChange={handle} required /></div>
              </div>
              <div className="form-group"><label>Progress ({form.progress}%)</label><input name="progress" type="range" min="0" max="100" value={form.progress} onChange={handle} style={{ padding: 0 }} /></div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
