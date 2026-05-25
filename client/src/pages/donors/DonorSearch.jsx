import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import API from '../../api/axios';

const BLOOD_GROUPS = ['','A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function DonorSearch() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ bloodGroup: '', city: '' });
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  const fetchDonors = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.bloodGroup) params.bloodGroup = filters.bloodGroup;
      if (filters.city) params.city = filters.city;
      const res = await API.get('/donors', { params });
      setDonors(res.data.data?.donors || []);
      setPagination(res.data.data?.pagination || { page: 1, pages: 1 });
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchDonors(); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchDonors(1); };

  return (
    <div className="page container fade-in">
      <div className="flex-between" style={{flexWrap:'wrap',gap:16}}>
        <div><h1 className="page-title">Find Blood Donors</h1><p className="page-subtitle">Search compatible donors near you</p></div>
        <Link to="/donors/register" className="btn btn-primary">Become a Donor</Link>
      </div>

      <form className="filters-bar" onSubmit={handleSearch}>
        <select className="form-input form-select" value={filters.bloodGroup} onChange={e => setFilters({...filters, bloodGroup: e.target.value})}>
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.filter(Boolean).map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <input className="form-input" placeholder="Search city..." value={filters.city} onChange={e => setFilters({...filters, city: e.target.value})} />
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      {loading ? <div className="loader-wrapper"><div className="loader" /></div> : donors.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🩸</div><div className="empty-title">No donors found</div><div className="empty-text">Try adjusting your filters</div></div>
      ) : (
        <>
          <div className="donor-grid">
            {donors.map(d => (
              <div key={d._id} className="card donor-card slide-up">
                <div className="donor-header">
                  <div className="donor-avatar">{d.user?.name?.[0] || '?'}</div>
                  <div><div className="donor-name">{d.user?.name}</div><div className="donor-city"><FaMapMarkerAlt /> {d.city}</div></div>
                  <div className="donor-blood">{d.bloodGroup}</div>
                </div>
                <div className="donor-details">
                  <span className={`badge ${d.isAvailable ? 'badge-success' : 'badge-danger'}`}>{d.isAvailable ? 'Available' : 'Unavailable'}</span>
                  <span className="badge badge-neutral">Age: {d.age}</span>
                  <span className="badge badge-neutral">Donations: {d.totalDonations}</span>
                  {d.isEligible !== undefined && <span className={`badge ${d.isEligible ? 'badge-success' : 'badge-warning'}`}>{d.isEligible ? 'Eligible' : 'Cooldown'}</span>}
                </div>
                {d.user?.phone && <div style={{marginTop:12,fontSize:'0.8rem',color:'var(--text-secondary)'}}><FaPhone /> {d.user.phone}</div>}
                {d.user?.email && <div style={{fontSize:'0.8rem',color:'var(--text-secondary)',marginTop:4}}><FaEnvelope /> {d.user.email}</div>}
              </div>
            ))}
          </div>
          {pagination.pages > 1 && (
            <div className="pagination">
              <button disabled={pagination.page <= 1} onClick={() => fetchDonors(pagination.page - 1)}>‹</button>
              {Array.from({length: pagination.pages}, (_, i) => (
                <button key={i+1} className={pagination.page === i+1 ? 'active' : ''} onClick={() => fetchDonors(i+1)}>{i+1}</button>
              ))}
              <button disabled={pagination.page >= pagination.pages} onClick={() => fetchDonors(pagination.page + 1)}>›</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
