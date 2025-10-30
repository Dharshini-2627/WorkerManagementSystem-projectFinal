import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import RegisterModal from "../pages/RegisterModal";
import "../styles/home.css";
import homeBg from "../assets/bg2.jpg";

const Home = () => {
  const [showRegister, setShowRegister] = useState(false);
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for logged in user on component mount and when returning to page
    checkUserProfile();
  }, []);

  const checkUserProfile = () => {
    const storedUser = localStorage.getItem("user");
    const storedWorker = localStorage.getItem("worker");

    try {
      if (storedUser && storedUser !== "undefined") {
        setProfile({ ...JSON.parse(storedUser), role: "user" });
      } else if (storedWorker && storedWorker !== "undefined") {
        const workerData = JSON.parse(storedWorker);
        setProfile({ ...workerData, role: "worker" });
      }
    } catch (err) {
      console.error("Failed to parse profile:", err);
      localStorage.removeItem("user");
      localStorage.removeItem("worker");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("worker");
    setProfile(null);
    navigate("/");
  };

  return (
    <div className="home" style={{ backgroundImage: `url(${homeBg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}>
      {/* Navigation */}
      <header className="navbar">
        <div className="nav-content">
          <div className="logo">
            <span className="logo-icon">⚡</span> WorkBee
          </div>
          <nav className="nav-links">
            <Link to="/find-worker" className="nav-link">Find Workers</Link>
            <a href="#features" className="nav-link">About Us</a>
            <a href="#footer" className="nav-link">Contact</a>
          </nav>
          <div className="auth-buttons">
            {profile ? (
              <>
                <button
                  className="profile-btn"
                  onClick={() =>
                    navigate(profile.role === "user" ? "/user-dashboard" : "/worker-dashboard")
                  }
                >
                  <span className="user-avatar">👤</span> {profile.name?.split(" ")[0] || "Profile"}
                </button>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <button className="login-btn" onClick={() => setShowRegister(true)}>Login</button>
                <button className="signup-btn" onClick={() => setShowRegister(true)}>Sign Up</button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1>Connect with Skilled Workers</h1>
            <p>
              Find the right talent for your project or become a worker and offer your services to a growing community of clients.
            </p>
            <div className="hero-buttons">
              <button className="cta-primary" onClick={() => navigate("/find-worker")}>
                <span className="btn-icon">🔍</span> Find a Worker
              </button>
              <button className="cta-secondary" onClick={() => navigate("/analytics")}>
                <span className="btn-icon">📊</span> Analytics
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services">
        <div className="services-content">
          <div className="section-header">
            <h2>Popular Services</h2>
            <p>Discover the most requested services in our platform</p>
          </div>
          <div className="service-grid">
            {[
              { name: "Plumbing", image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&h=300&fit=crop&crop=center", icon: "🔧" },
              { name: "Painting", image: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400&h=300&fit=crop&crop=center", icon: "🎨" },
              { name: "Electrical", image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center", icon: "💻" },
              { name: "Cleaning", image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop&crop=center", icon: "🧹" },
              { name: "Gardening", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop&crop=center", icon: "🌱" },
              { name: "Carpentry", image: "https://images.unsplash.com/photo-1503387837-b154d5074bd2?w=400&h=300&fit=crop&crop=center", icon: "🔨" },
            ].map((service) => (
              <div
                key={service.name}
                className="service-card"
                onClick={() => navigate(`/find-worker?skill=${encodeURIComponent(service.name)}`)}
                style={{
                  backgroundImage: `url(${service.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  minHeight: '250px',
                  borderRadius: '15px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 15px 35px rgba(0,0,0,0.25)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                }}
              >
                {/* Gradient overlay */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(45deg, rgba(59, 130, 246, 0.8) 0%, rgba(147, 51, 234, 0.8) 100%)',
                  opacity: 0,
                  transition: 'opacity 0.3s ease'
                }} className="service-overlay"></div>
                
                {/* Content */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '25px 20px',
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.9))',
                  color: 'white',
                  textAlign: 'center'
                }}>
                  <div style={{
                    fontSize: '2.5rem',
                    marginBottom: '10px'
                  }}>
                    {service.icon}
                  </div>
                  <h3 style={{
                    fontSize: '1.3rem',
                    fontWeight: '600',
                    margin: '0',
                    textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    letterSpacing: '0.5px'
                  }}>
                    {service.name}
                  </h3>
                  <p style={{
                    fontSize: '0.9rem',
                    margin: '5px 0 0 0',
                    opacity: '0.9',
                    fontWeight: '300'
                  }}>
                    Professional services
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features">
        <div className="features-content">
          <h2>Why Choose WorkBee?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🛡</div>
              <h3>Verified Workers</h3>
              <p>
                All workers are background checked and skill verified for your peace of mind.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Instant Matching</h3>
              <p>
                Get matched with the perfect worker for your project in minutes, not hours.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💳</div>
              <h3>Secure Payments</h3>
              <p>
                Safe and secure payment processing with money-back guarantee.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>24/7 Support</h3>
              <p>
                Round-the-clock customer support to help you with any questions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta">
        <div className="cta-content">
          <h2>Ready to Get Started?</h2>
          <p>
            Join thousands of satisfied clients and skilled workers on WorkConnect
          </p>
          <button className="cta-main" onClick={() => setShowRegister(true)}>
            <span className="btn-icon">🚀</span> Get Started Now
          </button>
          <div className="cta-features">
            <span className="cta-feature">✓ Free to join</span>
            <span className="cta-feature">✓ No hidden fees</span>
            <span className="cta-feature">✓ Cancel anytime</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" id="footer">
        <div className="footer-content">
          <div className="footer-main">
            <div className="footer-brand">
              <div className="footer-logo">
                <span className="logo-icon">⚡</span> WorkBee
              </div>
              <p>Connecting skilled workers with clients worldwide.</p>
            </div>
            <div className="footer-links">
              <div className="link-group">
                <h4>Company</h4>
                <a href="#about">About Us</a>
                <a href="#careers">Careers</a>
                <a href="#press">Press</a>
              </div>
              <div className="link-group">
                <h4>Support</h4>
                <a href="#help">Help Center</a>
                <a href="#contact">Contact Us</a>
                <a href="#status">Status</a>
              </div>
              <div className="link-group">
                <h4>Legal</h4>
                <a href="#terms">Terms of Service</a>
                <a href="#privacy">Privacy Policy</a>
                <a href="#cookies">Cookies</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2025 WorkBee. All rights reserved.</p>
            <div className="social-links"></div>
          </div>
        </div>
      </footer>

      {/* Register Modal */}
      {showRegister && (
        <RegisterModal
          close={() => setShowRegister(false)}
          onLogin={(newProfile) => {
            setProfile(newProfile);
            setShowRegister(false);
          }}
        />
      )}
    </div>
  );
};

export default Home;