import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function CreateRequest() {
  const [form, setForm] = useState({ bloodGroup:'', units:'', hospital:'', city:'', urgency:'normal', patientName:'', contactPhone:'', notes:'' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({...form, [k]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/requests', { ...form, units: Number(form.units) });
      toast.success('Blood request created!');
      navigate('/requests/my');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setLoading(false); }
  };

  return (
    <div className="page container fade-in">
      <div style={{maxWidth:600,margin:'0 auto'}}>
        <h1 className="page-title">Request Blood</h1>
        <p className="page-subtitle">Fill in the details for your blood request</p>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Blood Group *</label>
                <select className="form-input form-select" required value={form.bloodGroup} onChange={set('bloodGroup')}>
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Units Needed *</label>
                <input className="form-input" type="number" min={1} max={10} required placeholder="2" value={form.units} onChange={set('units')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Hospital *</label><input className="form-input" required placeholder="Mayo Hospital" value={form.hospital} onChange={set('hospital')} /></div>
              <div className="form-group"><label className="form-label">City *</label><input className="form-input" required placeholder="Lahore" value={form.city} onChange={set('city')} /></div>
            </div>
            <div className="form-group">
              <label className="form-label">Urgency Level</label>
              <select className="form-input form-select" value={form.urgency} onChange={set('urgency')}>
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Patient Name</label><input className="form-input" placeholder="Ali Khan" value={form.patientName} onChange={set('patientName')} /></div>
              <div className="form-group"><label className="form-label">Contact Phone</label><input className="form-input" placeholder="03001112233" value={form.contactPhone} onChange={set('contactPhone')} /></div>
            </div>
            <div className="form-group"><label className="form-label">Notes</label><textarea className="form-input" rows={3} placeholder="Additional info..." value={form.notes} onChange={set('notes')} /></div>
            <button className="btn btn-primary btn-block btn-lg" disabled={loading}>{loading ? 'Creating...' : 'Submit Request'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
