import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';

export default function DonorProfile() {
  const [donor, setDonor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/donors/my/profile').then(r => setDonor(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleAvail = async () => {
    try {
      const res = await API.patch('/donors/my/availability');
      setDonor(res.data.data);
      toast.success(`Availability: ${res.data.data.isAvailable ? 'ON' : 'OFF'}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="page container"><div className="loader-wrapper"><div className="loader" /></div></div>;
  if (!donor) return <div className="page container"><div className="empty-state"><div className="empty-icon">🩸</div><div className="empty-title">Not a Donor Yet</div><div className="empty-text">Register as a donor to see your profile</div></div></div>;

  return (
    <div className="page container fade-in">
      <h1 className="page-title">My Donor Profile</h1>
      <p className="page-subtitle">Manage your donor information</p>
      <div className="grid-2">
        <div className="card">
          <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:20}}>
            <div className="donor-avatar" style={{width:64,height:64,fontSize:'1.5rem'}}>{donor.user?.name?.[0]}</div>
            <div><h2 style={{fontSize:'1.2rem'}}>{donor.user?.name}</h2><p className="text-muted">{donor.user?.email}</p></div>
            <div style={{marginLeft:'auto',fontSize:'2.5rem',fontWeight:900,color:'var(--accent)'}}>{donor.bloodGroup}</div>
          </div>
          <div className="grid-2" style={{gap:12}}>
            <div><span className="text-muted" style={{fontSize:'0.8rem'}}>City</span><p style={{fontWeight:600}}>{donor.city}</p></div>
            <div><span className="text-muted" style={{fontSize:'0.8rem'}}>Age</span><p style={{fontWeight:600}}>{donor.age}</p></div>
            <div><span className="text-muted" style={{fontSize:'0.8rem'}}>Weight</span><p style={{fontWeight:600}}>{donor.weight || 'N/A'} kg</p></div>
            <div><span className="text-muted" style={{fontSize:'0.8rem'}}>Phone</span><p style={{fontWeight:600}}>{donor.user?.phone || 'N/A'}</p></div>
          </div>
        </div>
        <div className="card flex-col gap-md">
          <div className="stat-card"><div className="stat-value">{donor.totalDonations}</div><div className="stat-label">Total Donations</div></div>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'16px',background:'var(--bg-input)',borderRadius:'var(--radius-sm)'}}>
            <span style={{fontWeight:600}}>Availability</span>
            <button className={`btn btn-sm ${donor.isAvailable ? 'btn-success' : 'btn-danger'}`} onClick={toggleAvail}>
              {donor.isAvailable ? '✓ Available' : '✕ Unavailable'}
            </button>
          </div>
          <div style={{fontSize:'0.85rem',color:'var(--text-muted)'}}>
            Last Donated: {donor.lastDonated ? new Date(donor.lastDonated).toLocaleDateString() : 'Never'}
          </div>
          <div style={{fontSize:'0.85rem',color:'var(--text-muted)'}}>
            Medical: {donor.medicalConditions || 'None'}
          </div>
        </div>
      </div>
    </div>
  );
}
