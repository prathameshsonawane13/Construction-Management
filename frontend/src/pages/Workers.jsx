import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import api from '../utils/api';

const EMPTY = { name:'', email:'', phone:'', trade:'laborer', dailyRate:'', status:'available' };
const TRADES = ['mason','carpenter','electrician','plumber','painter','welder','laborer','engineer','supervisor','other'];

function Badge({ val }) {
  const map = { available:'badge-green', assigned:'badge-yellow', 'on-leave':'badge-gray' };
  return <span className={`badge ${map[val]||'badge-gray'}`}>{val}</span>;
}

export default function Workers() {
  const [workers, setWorkers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/workers').then(r => { setWorkers(r.data); setFiltered(r.data); }).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(workers.filter(w => w.name.toLowerCase().includes(q) || w.trade.toLowerCase().includes(q) || w.phone.includes(q)));
  }, [search, workers]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (w) => { setEditing(w._id); setForm({ name:w.name, email:w.email||'', phone:w.phone, trade:w.trade, dailyRate:w.dailyRate, status:w.status }); setModal(true); };
  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await api.put(`/workers/${editing}`, form); toast.success('Worker updated'); }
      else { await api.post('/workers', form); toast.success('Worker added'); }
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const del = async (id, name) => {
    if (!window.confirm(`Remove "${name}"?`)) return;
    try { await api.delete(`/workers/${id}`); toast.success('Removed'); load(); }
    catch { toast.error('Delete failed'); }
  };

  if (loading) return <div className="loader">Loading workers…</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Workers ({filtered.length})</div>
        <div className="flex items-center gap-3">
          <div className="search-box">
            <Search size={14} color="var(--text3)" />
            <input placeholder="Search workers…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Worker</button>
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? <div className="empty"><p>No workers found.</p></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Trade</th><th>Phone</th><th>Daily Rate</th><th>Current Project</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(w => (
                  <tr key={w._id}>
                    <td style={{ fontWeight:600 }}>{w.name}</td>
                    <td style={{ textTransform:'capitalize', color:'var(--text2)' }}>{w.trade}</td>
                    <td style={{ fontSize:13 }}>{w.phone}</td>
                    <td>₹{w.dailyRate?.toLocaleString()}/day</td>
                    <td style={{ color:'var(--text3)' }}>{w.currentProject?.name || '—'}</td>
                    <td><Badge val={w.status} /></td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm btn-secondary" onClick={() => openEdit(w)}><Pencil size={13} /></button>
                        <button className="btn btn-sm btn-danger" onClick={() => del(w._id, w.name)}><Trash2 size={13} /></button>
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
              <div className="modal-title">{editing ? 'Edit Worker' : 'Add Worker'}</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setModal(false)}><X size={14} /></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-row">
                <div className="form-group"><label>Name *</label><input name="name" value={form.name} onChange={handle} required /></div>
                <div className="form-group"><label>Phone *</label><input name="phone" value={form.phone} onChange={handle} required /></div>
              </div>
              <div className="form-group"><label>Email</label><input name="email" type="email" value={form.email} onChange={handle} /></div>
              <div className="form-row">
                <div className="form-group"><label>Trade *</label>
                  <select name="trade" value={form.trade} onChange={handle}>
                    {TRADES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Daily Rate (₹) *</label><input name="dailyRate" type="number" value={form.dailyRate} onChange={handle} required /></div>
              </div>
              <div className="form-group"><label>Status</label>
                <select name="status" value={form.status} onChange={handle}>
                  <option value="available">Available</option>
                  <option value="assigned">Assigned</option>
                  <option value="on-leave">On Leave</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
