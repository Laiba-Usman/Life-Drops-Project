import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaUsers, FaTint, FaHandHoldingHeart, FaBoxes } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import API from '../api/axios';
import { useAuth } from '../contexts/AuthContext';

const COLORS = ['#e63946','#f39c12','#2ecc71','#3498db','#9b59b6','#1abc9c','#e74c3c','#2980b9'];

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({ donors: 0, requests: 0, users: 0 });
  const [inventory, setInventory] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [invRes, donorRes, reqRes] = await Promise.all([
          API.get('/bloodbank/inventory'),
          API.get('/donors?limit=1'),
          isAdmin ? API.get('/requests?limit=5') : API.get('/requests/my?limit=5'),
        ]);
        setInventory(invRes.data.data || []);
        const donorData = donorRes.data.data;
        setStats(s => ({ ...s, donors: donorData?.pagination?.total || 0 }));
        const reqData = reqRes.data.data;
        setRecentRequests(reqData?.requests || []);
        setStats(s => ({ ...s, requests: reqData?.pagination?.total || 0 }));
        if (isAdmin) {
          try { const uRes = await API.get('/users?limit=1'); setStats(s => ({ ...s, users: uRes.data.data?.pagination?.total || 0 })); } catch {}
        }
      } catch {} finally { setLoading(false); }
    };
    load();
  }, [isAdmin]);

  const chartData = inventory.map(i => ({ name: i.bloodGroup, units: i.unitsAvailable }));
  const totalUnits = inventory.reduce((a, i) => a + i.unitsAvailable, 0);
  const pieData = inventory.filter(i => i.unitsAvailable > 0).map(i => ({ name: i.bloodGroup, value: i.unitsAvailable }));

  if (loading) return <div className="page container"><div className="loader-wrapper"><div className="loader" /></div></div>;

  return (
    <div className="page container fade-in">
      <h1 className="page-title">Welcome, {user?.name?.split(' ')[0]} 👋</h1>
      <p className="page-subtitle">Here's your Life Drops overview</p>

      <div className="dash-stats">
        <div className="card stat-card"><div className="stat-icon" style={{background:'var(--accent-soft)',color:'var(--accent)'}}><FaHandHoldingHeart /></div><div className="stat-value">{stats.donors}</div><div className="stat-label">Total Donors</div></div>
        <div className="card stat-card"><div className="stat-icon" style={{background:'rgba(243,156,18,0.12)',color:'var(--warning)'}}><FaTint /></div><div className="stat-value">{stats.requests}</div><div className="stat-label">Blood Requests</div></div>
        <div className="card stat-card"><div className="stat-icon" style={{background:'rgba(46,204,113,0.12)',color:'var(--success)'}}><FaBoxes /></div><div className="stat-value">{totalUnits}</div><div className="stat-label">Units in Bank</div></div>
        {isAdmin && <div className="card stat-card"><div className="stat-icon" style={{background:'rgba(52,152,219,0.12)',color:'var(--info)'}}><FaUsers /></div><div className="stat-value">{stats.users}</div><div className="stat-label">Total Users</div></div>}
      </div>

      <div className="dash-grid">
        <div className="card chart-card">
          <h3>Blood Bank Inventory</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
              <Bar dataKey="units" fill="var(--accent)" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card chart-card">
          <h3>Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={90} label={({name}) => name}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><p className="empty-text">No inventory data</p></div>}
        </div>
      </div>

      <div className="card mt-3">
        <div className="flex-between mb-2">
          <h3>Recent Requests</h3>
          <Link to="/requests" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {recentRequests.length > 0 ? (
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Blood</th><th>Hospital</th><th>City</th><th>Urgency</th><th>Status</th><th>Units</th></tr></thead>
              <tbody>
                {recentRequests.map(r => (
                  <tr key={r._id}>
                    <td><span className="badge badge-blood">{r.bloodGroup}</span></td>
                    <td>{r.hospital}</td>
                    <td>{r.city}</td>
                    <td><span className={`badge ${r.urgency==='critical'?'badge-danger':r.urgency==='urgent'?'badge-warning':'badge-info'}`}>{r.urgency}</span></td>
                    <td><span className={`badge ${r.status==='fulfilled'?'badge-success':r.status==='cancelled'?'badge-danger':'badge-warning'}`}>{r.status}</span></td>
                    <td>{r.units}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="empty-state"><p className="empty-text">No requests yet</p></div>}
      </div>

      <div className="grid-3 mt-3">
        <Link to="/donors/register" className="card" style={{textAlign:'center',textDecoration:'none',color:'var(--text-primary)'}}><FaHandHoldingHeart style={{fontSize:'1.5rem',color:'var(--accent)',marginBottom:8}} /><h3>Become a Donor</h3><p className="text-muted" style={{fontSize:'0.8rem',marginTop:4}}>Register as a blood donor</p></Link>
        <Link to="/requests/create" className="card" style={{textAlign:'center',textDecoration:'none',color:'var(--text-primary)'}}><FaTint style={{fontSize:'1.5rem',color:'var(--warning)',marginBottom:8}} /><h3>Request Blood</h3><p className="text-muted" style={{fontSize:'0.8rem',marginTop:4}}>Create a blood request</p></Link>
        <Link to="/donors" className="card" style={{textAlign:'center',textDecoration:'none',color:'var(--text-primary)'}}><FaUsers style={{fontSize:'1.5rem',color:'var(--info)',marginBottom:8}} /><h3>Search Donors</h3><p className="text-muted" style={{fontSize:'0.8rem',marginTop:4}}>Find compatible donors</p></Link>
      </div>
    </div>
  );
}
