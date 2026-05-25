import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import API from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Inventory() {
  const { isAdmin } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [units, setUnits] = useState('');

  const fetch = () => { API.get('/bloodbank/inventory').then(r => setInventory(r.data.data || [])).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { fetch(); }, []);

  const handleSetStock = async (bg) => {
    try {
      await API.patch(`/bloodbank/inventory/${encodeURIComponent(bg)}`, { units: Number(units) });
      toast.success(`${bg} stock updated`);
      setEditing(null); setUnits('');
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const chartData = inventory.map(i => ({ name: i.bloodGroup, units: i.unitsAvailable }));
  const totalUnits = inventory.reduce((a, i) => a + i.unitsAvailable, 0);

  if (loading) return <div className="page container"><div className="loader-wrapper"><div className="loader" /></div></div>;

  return (
    <div className="page container fade-in">
      <h1 className="page-title">Blood Bank Inventory</h1>
      <p className="page-subtitle">Total: <strong>{totalUnits}</strong> units across {inventory.length} blood groups</p>

      <div className="inventory-grid mb-3">
        {inventory.map(item => (
          <div key={item.bloodGroup} className="card blood-card">
            <div className="blood-type">{item.bloodGroup}</div>
            <div className="blood-units">{item.unitsAvailable}</div>
            <div className="blood-label">units available</div>
            {isAdmin && (
              editing === item.bloodGroup ? (
                <div style={{marginTop:12,display:'flex',gap:6}}>
                  <input className="form-input" type="number" min={0} placeholder="Units" value={units} onChange={e => setUnits(e.target.value)} style={{width:80,padding:'6px 8px',fontSize:'0.8rem'}} />
                  <button className="btn btn-success btn-sm" onClick={() => handleSetStock(item.bloodGroup)}>✓</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditing(null)}>✕</button>
                </div>
              ) : (
                <button className="btn btn-secondary btn-sm mt-2" onClick={() => { setEditing(item.bloodGroup); setUnits(String(item.unitsAvailable)); }}>Edit Stock</button>
              )
            )}
          </div>
        ))}
      </div>

      <div className="card chart-card">
        <h3>Inventory Overview</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
            <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
            <Bar dataKey="units" fill="var(--accent)" radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
