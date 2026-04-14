import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import api from '../utils/api';

const EMPTY = { name:'', category:'cement', project:'', quantity:'', unit:'units', unitPrice:'', supplier:'', deliveryDate:'', status:'ordered' };
const CATS = ['cement','steel','bricks','sand','gravel','wood','glass','tiles','paint','electrical','plumbing','other'];

function Badge({ val }) {
  const map = { ordered:'badge-blue', delivered:'badge-yellow', 'in-use':'badge-green', exhausted:'badge-red' };
  return <span className={`badge ${map[val]||'badge-gray'}`}>{val}</span>;
}

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([api.get('/materials'), api.get('/projects')])
    .then(([m, p]) => { setMaterials(m.data); setFiltered(m.data); setProjects(p.data); })
    .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(materials.filter(m => m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q) || m.project?.name?.toLowerCase().includes(q)));
  }, [search, materials]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (m) => {
    setEditing(m._id);
    setForm({ name:m.name, category:m.category, project:m.project?._id||'', quantity:m.quantity, unit:m.unit, unitPrice:m.unitPrice, supplier:m.supplier||'', deliveryDate:m.deliveryDate?.slice(0,10)||'', status:m.status });
    setModal(true);
  };
  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await api.put(`/materials/${editing}`, form); toast.success('Material updated'); }
      else { await api.post('/materials', form); toast.success('Material added'); }
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete material?')) return;
    try { await api.delete(`/materials/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const totalCost = filtered.reduce((s, m) => s + (m.totalCost || 0), 0);

  if (loading) return <div className="loader">Loading materials…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Materials ({filtered.length})</div>
          <div style={{ fontSize:13, color:'var(--text3)', marginTop:2 }}>
            Total Value: <span style={{ color:'var(--accent)', fontWeight:600 }}>₹{totalCost.toLocaleString()}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="search-box">
            <Search size={14} color="var(--text3)" />
            <input placeholder="Search materials…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Material</button>
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? <div className="empty"><p>No materials found.</p></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Category</th><th>Project</th><th>Qty</th><th>Unit Price</th><th>Total Cost</th><th>Supplier</th><th>Delivery</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(m => (
                  <tr key={m._id}>
                    <td style={{ fontWeight:600 }}>{m.name}</td>
                    <td style={{ textTransform:'capitalize', color:'var(--text2)' }}>{m.category}</td>
                    <td style={{ color:'var(--text3)', fontSize:13 }}>{m.project?.name || '—'}</td>
                    <td>{m.quantity} {m.unit}</td>
                    <td>₹{m.unitPrice?.toLocaleString()}</td>
                    <td style={{ color:'var(--accent)', fontWeight:600 }}>₹{m.totalCost?.toLocaleString()}</td>
                    <td style={{ color:'var(--text3)', fontSize:13 }}>{m.supplier || '—'}</td>
                    <td style={{ color:'var(--text3)', fontSize:13 }}>{m.deliveryDate?.slice(0,10) || '—'}</td>
                    <td><Badge val={m.status} /></td>
                    <td>
                      <div className="actions">
                        <button className="btn btn-sm btn-secondary" onClick={() => openEdit(m)}><Pencil size={13} /></button>
                        <button className="btn btn-sm btn-danger" onClick={() => del(m._id)}><Trash2 size={13} /></button>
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
              <div className="modal-title">{editing ? 'Edit Material' : 'Add Material'}</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setModal(false)}><X size={14} /></button>
            </div>
            <form onSubmit={submit}>
              <div className="form-row">
                <div className="form-group"><label>Name *</label><input name="name" value={form.name} onChange={handle} required /></div>
                <div className="form-group"><label>Category *</label>
                  <select name="category" value={form.category} onChange={handle}>
                    {CATS.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Project *</label>
                <select name="project" value={form.project} onChange={handle} required>
                  <option value="">Select project…</option>
                  {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Quantity *</label><input name="quantity" type="number" value={form.quantity} onChange={handle} required /></div>
                <div className="form-group"><label>Unit</label><input name="unit" value={form.unit} onChange={handle} placeholder="bags, kg, tonnes…" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Unit Price (₹) *</label><input name="unitPrice" type="number" value={form.unitPrice} onChange={handle} required /></div>
                <div className="form-group"><label>Supplier</label><input name="supplier" value={form.supplier} onChange={handle} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Delivery Date</label><input name="deliveryDate" type="date" value={form.deliveryDate} onChange={handle} /></div>
                <div className="form-group"><label>Status</label>
                  <select name="status" value={form.status} onChange={handle}>
                    <option value="ordered">Ordered</option><option value="delivered">Delivered</option>
                    <option value="in-use">In Use</option><option value="exhausted">Exhausted</option>
                  </select>
                </div>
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
