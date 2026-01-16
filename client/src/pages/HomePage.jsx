import React from 'react';
import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';

export default function HomePage() {
  return (
    <div className="landing-root">
      {/* Navbar */}
      <PublicNavbar />

      {/* Hero */}
      <section id="home" className="landing-hero">
        <div className="landing-hero-content">
          <h1>Welcome to Swyam Square Library</h1>
          <p>
            Your destination for a peaceful, air-conditioned, and fully equipped
            study environment in Sitapur. Open 24x7.
          </p>
          <div className="landing-hero-buttons">
            <Link to="/register" className="btn-primary">
              Join Library
            </Link>
            <Link to="/login" className="btn-secondary">
              Member Login
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="landing-section">
        <div className="landing-container">
          <h2 className="landing-section-title">About Swyam Square</h2>
          <p className="landing-about-text">
            Swyam Square Library (S²) provides a high-quality study atmosphere in Naipalapur.
            We offer a distraction-free environment with comfortable seating, climate control
            for all seasons, and high-speed internet to help you achieve your academic goals.
          </p>
        </div>
      </section>

      {/* Facilities - Updated from Flyer */}
      <section id="facilities" className="landing-section">
        <div className="landing-container">
          <h2 className="landing-section-title">Our Premium Facilities</h2>
          <div className="landing-cards-grid">
            <div className="landing-card">
              <div className="landing-card-icon">❄️</div>
              <h3>AC & Heater</h3>
              <p>Fully Air-Conditioned for summer & Heater setup for winter comfort.</p>
            </div>
            <div className="landing-card">
              <div className="landing-card-icon">📶</div>
              <h3>High Speed Wi-Fi</h3>
              <p>Unlimited high-speed internet access for your online lectures.</p>
            </div>
            <div className="landing-card">
              <div className="landing-card-icon">💧</div>
              <h3>RO Drinking Water</h3>
              <p>Clean and chilled RO drinking water available 24/7.</p>
            </div>
            <div className="landing-card">
              <div className="landing-card-icon">📰</div>
              <h3>Daily Newspaper</h3>
              <p>Stay updated with current affairs with daily newspapers.</p>
            </div>
            <div className="landing-card">
              <div className="landing-card-icon">📹</div>
              <h3>CCTV Surveillance</h3>
              <p>Secure environment monitored by CCTV cameras.</p>
            </div>
            <div className="landing-card">
              <div className="landing-card-icon">🕒</div>
              <h3>24x7 Open</h3>
              <p>Study anytime—morning, evening, or night shifts available.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Rules - Expanded */}
      <section id="rules" className="landing-section landing-light">
        <div className="landing-container">
          <h2 className="landing-section-title">Library Rules & Discipline</h2>
          <div className="landing-rules-grid">
            <div className="landing-rule">
              <strong>Strict Silence:</strong> Complete silence must be maintained in the study hall.
            </div>
            <div className="landing-rule">
              <strong>Mobile Usage:</strong> Phones must be on silent mode. Calls are not allowed inside.
            </div>
            <div className="landing-rule">
              <strong>Seat Discipline:</strong> Do not change reserved seats without admin permission.
            </div>
            <div className="landing-rule">
              <strong>Cleanliness:</strong> Keep your desk clean. No food allowed inside the study area.
            </div>
            <div className="landing-rule">
              <strong>Resource Usage:</strong> Wi-Fi is strictly for educational purposes only.
            </div>
            <div className="landing-rule">
              <strong>ID Card:</strong> Members must carry their valid library ID card.
            </div>
          </div>
        </div>
      </section>

      {/* Location Section - New */}
      <section id="location" className="landing-section">
        <div className="landing-container">
          <h2 className="landing-section-title">Visit Us</h2>
          <p style={{ textAlign: 'center', marginBottom: '20px' }}>
            Naipalapur, Hanuman Mandir K Samne, New Ploting - Sitapur
          </p>
          <div className="map-container" style={{ width: '100%', height: '400px', borderRadius: '10px', overflow: 'hidden' }}>
            {/* NOTE: To make the map work perfectly, go to Google Maps, search for "Naipalapur Sitapur", 
               click "Share" -> "Embed a map", and replace the src URL below with your specific one.
            */}
            <iframe
              title="Swyam Square Library Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3545.67!2d80.66!3d27.56!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjfCsDMzJzM2LjAiTiA4MMKwMzknMzYuMCJF!5e0!3m2!1sen!2sin!4v1600000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy">
            </iframe>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="landing-footer">
        <div className="landing-container landing-footer-grid">
          <div>
            <h3>
              <span role="img" aria-label="book">
                📚
              </span>{' '}
              Swyam Square
            </h3>
            <p>High-speed internet, RO water, and a peaceful AC environment for your success.</p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <a href="#facilities">Facilities</a>
            <a href="#location">Location</a>
          </div>
          <div>
            <h4>Contact Us</h4>
            <p>📞 8756219596</p>
            <p>📞 8400939636</p>
          </div>
          <div>
            <h4>Address</h4>
            <p>Naipalapur, Hanuman Mandir K Samne</p>
            <p>New Ploting - Sitapur</p>
          </div>
        </div>
        <div className="landing-footer-bottom">
          © {new Date().getFullYear()} Swyam Square Library. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
