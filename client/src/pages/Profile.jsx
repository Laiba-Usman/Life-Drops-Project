import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({...form, [k]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.patch(`/users/${user._id || user.id}`, form);
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setLoading(false); }
  };

  return (
    <div className="page container fade-in" style={{maxWidth:600,margin:'0 auto'}}>
      <h1 className="page-title">My Profile</h1>
      <p className="page-subtitle">Update your personal information</p>
      <div className="card">
        <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:24}}>
          <div className="user-avatar" style={{width:64,height:64,fontSize:'1.5rem',borderRadius:'50%',background:'var(--accent)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center'}}>{user?.name?.[0]?.toUpperCase()}</div>
          <div><h2 style={{fontSize:'1.1rem'}}>{user?.name}</h2><p className="text-muted">{user?.email}</p><span className="badge badge-blood mt-1">{user?.role}</span></div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={set('name')} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={set('phone')} /></div>
            <div className="form-group"><label className="form-label">City</label><input className="form-input" value={form.city} onChange={set('city')} /></div>
          </div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={user?.email || ''} disabled style={{opacity:0.5}} /></div>
          <button className="btn btn-primary btn-block" disabled={loading}>{loading ? 'Saving...' : 'Update Profile'}</button>
        </form>
      </div>
    </div>
  );
}
