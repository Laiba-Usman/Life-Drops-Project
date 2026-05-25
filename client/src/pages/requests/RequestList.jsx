import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const BLOOD_GROUPS = ['','A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function RequestList() {
  const { isAdmin } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ bloodGroup: '', status: '', urgency: '' });

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.bloodGroup) params.bloodGroup = filters.bloodGroup;
      if (filters.status) params.status = filters.status;
      if (filters.urgency) params.urgency = filters.urgency;
      const endpoint = isAdmin ? '/requests' : '/requests/my';
      const res = await API.get(endpoint, { params });
      setRequests(res.data.data?.requests || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchRequests(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await API.patch(`/requests/${id}/status`, { status });
      toast.success(`Request ${status}`);
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="page container fade-in">
      <div className="flex-between" style={{flexWrap:'wrap',gap:16}}>
        <div><h1 className="page-title">{isAdmin ? 'All Blood Requests' : 'Blood Requests'}</h1><p className="page-subtitle">Manage blood requests</p></div>
        <Link to="/requests/create" className="btn btn-primary">New Request</Link>
      </div>
      <div className="filters-bar">
        <select className="form-input form-select" value={filters.bloodGroup} onChange={e => setFilters({...filters, bloodGroup: e.target.value})}>
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.filter(Boolean).map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <select className="form-input form-select" value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
          <option value="">All Status</option>
          <option value="pending">Pending</option><option value="fulfilled">Fulfilled</option><option value="cancelled">Cancelled</option>
        </select>
        <select className="form-input form-select" value={filters.urgency} onChange={e => setFilters({...filters, urgency: e.target.value})}>
          <option value="">All Urgency</option>
          <option value="normal">Normal</option><option value="urgent">Urgent</option><option value="critical">Critical</option>
        </select>
        <button className="btn btn-primary" onClick={fetchRequests}>Filter</button>
      </div>

      {loading ? <div className="loader-wrapper"><div className="loader" /></div> : requests.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📋</div><div className="empty-title">No requests found</div></div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>Blood</th><th>Hospital</th><th>City</th><th>Units</th><th>Urgency</th><th>Status</th><th>Date</th>{isAdmin && <th>Actions</th>}</tr></thead>
            <tbody>
              {requests.map(r => (
                <tr key={r._id}>
                  <td><span className="badge badge-blood">{r.bloodGroup}</span></td>
                  <td>{r.hospital}</td><td>{r.city}</td><td>{r.units}</td>
                  <td><span className={`badge ${r.urgency==='critical'?'badge-danger':r.urgency==='urgent'?'badge-warning':'badge-info'}`}>{r.urgency}</span></td>
                  <td><span className={`badge ${r.status==='fulfilled'?'badge-success':r.status==='cancelled'?'badge-danger':'badge-warning'}`}>{r.status}</span></td>
                  <td style={{fontSize:'0.8rem'}}>{new Date(r.createdAt).toLocaleDateString()}</td>
                  {isAdmin && <td>
                    {r.status === 'pending' && <>
                      <button className="btn btn-success btn-sm" onClick={() => updateStatus(r._id, 'fulfilled')} style={{marginRight:4}}>Fulfill</button>
                      <button className="btn btn-danger btn-sm" onClick={() => updateStatus(r._id, 'cancelled')}>Cancel</button>
                    </>}
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
