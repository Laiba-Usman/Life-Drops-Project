import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/requests/my').then(r => setRequests(r.data.data?.requests || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page container"><div className="loader-wrapper"><div className="loader" /></div></div>;

  return (
    <div className="page container fade-in">
      <div className="flex-between" style={{flexWrap:'wrap',gap:16}}>
        <div><h1 className="page-title">My Blood Requests</h1><p className="page-subtitle">Track your request history</p></div>
        <Link to="/requests/create" className="btn btn-primary">New Request</Link>
      </div>
      {requests.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📋</div><div className="empty-title">No requests yet</div><div className="empty-text">Create your first blood request</div></div>
      ) : (
        <div className="donor-grid">
          {requests.map(r => (
            <div key={r._id} className="card request-card slide-up">
              <div className="request-header">
                <span className="request-blood">{r.bloodGroup}</span>
                <span className={`badge ${r.urgency==='critical'?'badge-danger':r.urgency==='urgent'?'badge-warning':'badge-info'}`}>{r.urgency}</span>
              </div>
              <div className="request-info">
                <div><span>Hospital</span><br/><strong>{r.hospital}</strong></div>
                <div><span>City</span><br/><strong>{r.city}</strong></div>
                <div><span>Units</span><br/><strong>{r.units}</strong></div>
                <div><span>Status</span><br/><strong><span className={`badge ${r.status==='fulfilled'?'badge-success':r.status==='cancelled'?'badge-danger':'badge-warning'}`}>{r.status}</span></strong></div>
              </div>
              {r.patientName && <p style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>Patient: {r.patientName}</p>}
              <p style={{fontSize:'0.75rem',color:'var(--text-muted)',marginTop:8}}>Created: {new Date(r.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
