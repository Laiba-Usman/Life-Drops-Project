import { useState, useEffect } from 'react';
import { FaBell, FaCheck, FaTrash } from 'react-icons/fa';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function Notifications() {
  const [data, setData] = useState({ notifications: [], unreadCount: 0 });
  const [loading, setLoading] = useState(true);

  const fetch = () => { API.get('/notifications/my').then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { fetch(); }, []);

  const markRead = async (id) => { try { await API.patch(`/notifications/${id}/read`); fetch(); } catch {} };
  const markAllRead = async () => { try { await API.patch('/notifications/read-all'); toast.success('All marked as read'); fetch(); } catch {} };
  const deleteNotif = async (id) => { try { await API.delete(`/notifications/${id}`); toast.success('Deleted'); fetch(); } catch {} };

  if (loading) return <div className="page container"><div className="loader-wrapper"><div className="loader" /></div></div>;

  return (
    <div className="page container fade-in" style={{maxWidth:700,margin:'0 auto'}}>
      <div className="flex-between mb-3">
        <div><h1 className="page-title">Notifications</h1><p className="page-subtitle">{data.unreadCount} unread</p></div>
        {data.unreadCount > 0 && <button className="btn btn-secondary btn-sm" onClick={markAllRead}><FaCheck /> Mark All Read</button>}
      </div>
      {data.notifications.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🔔</div><div className="empty-title">No notifications</div><div className="empty-text">You're all caught up!</div></div>
      ) : (
        <div className="notif-list">
          {data.notifications.map(n => (
            <div key={n._id} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
              <div className="notif-icon"><FaBell /></div>
              <div className="notif-content">
                <div className="notif-title">{n.title}</div>
                <div className="notif-msg">{n.message}</div>
                <div className="notif-time">{new Date(n.createdAt).toLocaleString()}</div>
              </div>
              <div className="notif-actions">
                {!n.isRead && <button className="btn btn-sm btn-secondary" onClick={() => markRead(n._id)} title="Mark read"><FaCheck /></button>}
                <button className="btn btn-sm btn-danger" onClick={() => deleteNotif(n._id)} title="Delete"><FaTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
