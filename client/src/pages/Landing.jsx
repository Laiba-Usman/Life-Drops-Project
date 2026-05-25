import { Link } from 'react-router-dom';
import { FaHeartbeat, FaSearch, FaTint, FaHospital, FaBell, FaShieldAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const features = [
  { icon: <FaSearch />, title: 'Find Donors', desc: 'Search donors by blood group, city, and availability in seconds.' },
  { icon: <FaTint />, title: 'Request Blood', desc: 'Create urgent blood requests and get matched with compatible donors.' },
  { icon: <FaHospital />, title: 'Blood Bank', desc: 'Track real-time blood inventory across all blood groups.' },
  { icon: <FaBell />, title: 'Notifications', desc: 'Get instant alerts when your request is fulfilled or a donor matches.' },
  { icon: <FaShieldAlt />, title: 'Secure Platform', desc: 'JWT authentication and role-based access keep your data safe.' },
  { icon: <FaHeartbeat />, title: 'Save Lives', desc: 'Connect donors with patients. Every drop counts, every second matters.' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="fade-in">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Every <span>Drop</span> of Blood<br />Can Save a Life</h1>
            <p>Life Drops connects blood donors with patients in need. Find compatible donors instantly, manage blood requests with urgency levels, and track hospital blood bank inventory — all in one platform.</p>
            <div className="hero-actions">
              {user ? (
                <Link to="/dashboard" className="btn btn-primary btn-lg">Go to Dashboard</Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">Become a Donor</Link>
                  <Link to="/donors" className="btn btn-secondary btn-lg">Find Donors</Link>
                </>
              )}
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><div className="stat-num">8</div><div className="stat-text">Blood Groups</div></div>
              <div className="hero-stat"><div className="stat-num">24/7</div><div className="stat-text">Available</div></div>
              <div className="hero-stat"><div className="stat-num">100%</div><div className="stat-text">Free</div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section container">
        <h2>Why Choose <span className="text-accent">Life Drops</span>?</h2>
        <div className="grid-3">
          {features.map((f, i) => (
            <div key={i} className="card feature-card slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section container">
        <div className="cta-card">
          <h2>Ready to Make a Difference?</h2>
          <p>Join thousands of donors and help save lives today. Registration takes less than a minute.</p>
          <Link to="/register" className="btn btn-lg">Get Started Now</Link>
        </div>
      </section>

      <footer style={{ textAlign: 'center', padding: '32px 20px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        <p>© 2025 Life Drops — Blood Donation Platform. Built with MERN Stack.</p>
      </footer>
    </div>
  );
}
