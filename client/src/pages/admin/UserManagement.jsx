import { useState, useEffect } from 'react';
import { FaTrash } from 'react-icons/fa';
import API from '../../api/axios';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (search) params.search = search;
      const res = await API.get('/users', { params });
      setUsers(res.data.data?.users || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const changeRole = async (id, role) => {
    try {
      await API.patch(`/users/${id}/role`, { role });
      toast.success('Role updated');
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try { await API.delete(`/users/${id}`); toast.success('Deleted'); fetchUsers(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="page container fade-in">
      <h1 className="page-title">User Management</h1>
      <p className="page-subtitle">Manage all platform users</p>

      <div className="filters-bar">
        <input className="form-input" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} style={{maxWidth:300}} />
        <button className="btn btn-primary" onClick={fetchUsers}>Search</button>
      </div>

      {loading ? <div className="loader-wrapper"><div className="loader" /></div> : (
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td style={{fontWeight:600}}>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td>{u.city || '—'}</td>
                  <td>
                    <select className="form-input form-select" style={{width:'auto',padding:'4px 28px 4px 8px',fontSize:'0.8rem'}} value={u.role} onChange={e => changeRole(u._id, e.target.value)}>
                      <option value="user">user</option><option value="donor">donor</option><option value="admin">admin</option>
                    </select>
                  </td>
                  <td style={{fontSize:'0.8rem'}}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => deleteUser(u._id)}><FaTrash /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
