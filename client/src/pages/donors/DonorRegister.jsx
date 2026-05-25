import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';

import { useAuth } from '../../contexts/AuthContext';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function DonorRegister() {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({ bloodGroup: '', city: '', age: '', weight: '', medicalConditions: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({...form, [k]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = { ...form, age: Number(form.age), weight: form.weight ? Number(form.weight) : undefined };
      await API.post('/donors/register', data);
      await refreshUser();
      toast.success('Registered as donor!');
      navigate('/dashboard');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to register'); } finally { setLoading(false); }
  };

  return (
    <div className="page container fade-in">
      <div style={{maxWidth:600,margin:'0 auto'}}>
        <h1 className="page-title">Become a Donor</h1>
        <p className="page-subtitle">Fill in your details to register as a blood donor</p>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Blood Group *</label>
              <select className="form-input form-select" required value={form.bloodGroup} onChange={set('bloodGroup')}>
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">City *</label><input className="form-input" required placeholder="Lahore" value={form.city} onChange={set('city')} /></div>
              <div className="form-group"><label className="form-label">Age *</label><input className="form-input" type="number" required min={18} max={65} placeholder="25" value={form.age} onChange={set('age')} /></div>
            </div>
            <div className="form-group"><label className="form-label">Weight (kg)</label><input className="form-input" type="number" min={50} placeholder="65" value={form.weight} onChange={set('weight')} /></div>
            <div className="form-group"><label className="form-label">Medical Conditions</label><textarea className="form-input" rows={3} placeholder="None" value={form.medicalConditions} onChange={set('medicalConditions')} /></div>
            <button className="btn btn-primary btn-block btn-lg" disabled={loading}>{loading ? 'Registering...' : 'Register as Donor'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
