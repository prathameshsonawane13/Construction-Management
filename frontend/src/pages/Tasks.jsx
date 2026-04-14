import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import api from '../utils/api';

const EMPTY = { title:'', description:'', project:'', assignedTo:'', priority:'medium', status:'todo', dueDate:'' };

function Badge({ val }) {
  const map = { todo:'badge-gray','in-progress':'badge-yellow',review:'badge-blue',done:'badge-green', low:'badge-green',medium:'badge-yellow',high:'badge-red',critical:'badge-red' };
  return <span className={`badge ${map[val]||'badge-gray'}`}>{val}</span>;
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([api.get('/tasks'), api.get('/projects'), api.get('/workers')])
    .then(([t, p, w]) => { setTasks(t.data); setFiltered(t.data); setProjects(p.data); setWorkers(w.data); })
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(tasks.filter(t => t.title.toLowerCase().includes(q) || t.project?.name?.toLowerCase().includes(q)));
  }, [search, tasks]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (t) => { setEditing(t._id); setForm({ ...t, project: t.project?._id||'', assignedTo: t.assignedTo?._id||'', dueDate: t.dueDate?.slice(0,10)||'' }); setModal(true); };

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.assignedTo) delete payload.assignedTo;
      if (editing) { await api.put(`/tasks/${editing}`, payload); toast.success('Task updated'); }
      else { await api.post('/tasks', payload); toast.success('Task created'); }
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try { await api.delete(`/tasks/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  if (loading) return <div className="loader">Loading tasks…</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Tasks ({filtered.length})</div>
        <div className="flex items-center gap-3">
          <div className="search-box">
            <Search size={14} color="var(--text3)" />
            <input placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> New Task</button>
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? <div className="empty"><p>No tasks found.</p></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Title</th><th>Project</th><th>Assigned To</th><th>Priority</th><th>Status</th><th>Due Date</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t._id}>
                    <td style={{ fontWeight:500 }}>{t.title}</td>
                    <td style={{ color:'var(--text2)' }}>{t.project?.name || '—'}</td>
                    <td>{t.assignedTo?.name || <span style={{ color:'var(--text3)' }}>Unassigned</span>}</td>
                    <td><Badge val={t.priority} /></td>
                    <td><Badge val={t.status} /></td>
                    <td style={{ color:'var(--text3)', fontSize:13 }}>{t.dueDate?.slice(0,10) || '—'}</td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm btn-secondary" onClick={() => openEdit(t)}><Pencil size={13} /></button>
                        <button className="btn btn-sm btn-danger" onClick={() => del(t._id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <div className="modal-title">{editing ? 'Edit Task' : 'New Task'}</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setModal(false)}><X size={14} /></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-group"><label>Title *</label><input name="title" value={form.title} onChange={handle} required /></div>
              <div className="form-group"><label>Description</label><textarea name="description" value={form.description} onChange={handle} /></div>
              <div className="form-row">
                <div className="form-group"><label>Project *</label>
                  <select name="project" value={form.project} onChange={handle} required>
                    <option value="">Select project…</option>
                    {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Assign To</label>
                  <select name="assignedTo" value={form.assignedTo} onChange={handle}>
                    <option value="">Unassigned</option>
                    {workers.map(w => <option key={w._id} value={w._id}>{w.name} ({w.trade})</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Priority</label>
                  <select name="priority" value={form.priority} onChange={handle}>
                    <option value="low">Low</option><option value="medium">Medium</option>
                    <option value="high">High</option><option value="critical">Critical</option>
                  </select>
                </div>
                <div className="form-group"><label>Status</label>
                  <select name="status" value={form.status} onChange={handle}>
                    <option value="todo">To Do</option><option value="in-progress">In Progress</option>
                    <option value="review">Review</option><option value="done">Done</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Due Date</label><input name="dueDate" type="date" value={form.dueDate} onChange={handle} /></div>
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
