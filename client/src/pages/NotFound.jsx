import { Link } from 'react-router-dom';
import { FaHeartbeat } from 'react-icons/fa';

export default function NotFound() {
  return (
    <div className="auth-page fade-in">
      <div className="text-center">
        <FaHeartbeat style={{ fontSize: '4rem', color: 'var(--accent)', marginBottom: 24 }} />
        <h1 style={{ fontSize: '5rem', fontWeight: 900, color: 'var(--accent)' }}>404</h1>
        <h2 style={{ marginBottom: 16 }}>Page Not Found</h2>
        <p className="text-muted" style={{ marginBottom: 32 }}>The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary btn-lg">Go Home</Link>
      </div>
    </div>
  );
}
