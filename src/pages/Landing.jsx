import { useNavigate } from "react-router-dom";
import "../styles/global.css";
import "../styles/landing.css";
import CarIcon from "../components/icons/CarIcon";
import { ShieldIcon, MoneyIcon, LocationIcon, CheckIcon } from "../components/icons/LandingIcons";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="app landing-page">
      {/* ===== HEADER ===== */}
      <div className="landing-header">
        <div className="container header-content">
          <h3>SMG</h3>
          <div className="header-actions">
            <button className="btn-outline" onClick={() => navigate("/login")}>
              Sign In
            </button>
          </div>
        </div>
      </div>

      <div className="landing-content">
        {/* ===== HERO SECTION ===== */}
        <div className="hero-section">
          <div className="container">
            <div className="hero-content">
              <h1>SMG</h1>
              <p className="hero-subtitle">Your trusted ride companion</p>
              <p className="hero-description">
                Experience seamless rides with our reliable and safe transportation service.
                Book your ride in seconds and reach your destination with comfort.
              </p>

              <div className="hero-features">
                <div className="feature-item">
                  <div className="feature-icon-wrapper">
                    <CarIcon size={32} />
                  </div>
                  <span className="feature-text">Quick Booking</span>
                </div>
                <div className="feature-item">
                  <div className="feature-icon-wrapper">
                    <ShieldIcon size={32} />
                  </div>
                  <span className="feature-text">Safe & Secure</span>
                </div>
                <div className="feature-item">
                  <div className="feature-icon-wrapper">
                    <MoneyIcon size={32} />
                  </div>
                  <span className="feature-text">Affordable</span>
                </div>
              </div>

              <button
                className="btn-primary hero-button"
                onClick={() => navigate("/signup")}
              >
                Get Started
              </button>
            </div>
          </div>
        </div>

        {/* ===== MAP SECTION ===== */}
        <div className="section map-section-wrapper">
          <div className="container">
            <div className="map-section">
              <div className="map-container">
                <div className="map-header">
                  <h4>Find nearby rides</h4>
                  <div className="location-indicator">
                    <span className="location-dot"></span>
                    <span className="location-text">Current Location</span>
                  </div>
                </div>

                {/* Simulated map area */}
                <div className="map-simulation">
                  <div className="map-grid">
                    {/* Simulated roads */}
                    <div className="road-horizonal top"></div>
                    <div className="road-horizonal middle"></div>
                    <div className="road-horizonal bottom"></div>
                    <div className="road-vertical left"></div>
                    <div className="road-vertical center"></div>
                    <div className="road-vertical right"></div>

                    {/* Simulated nearby drivers */}
                    <div className="driver-marker" style={{ top: '20%', left: '30%' }}>
                      <div className="driver-icon"><CarIcon size={24} /></div>
                    </div>
                    <div className="driver-marker" style={{ top: '40%', left: '60%' }}>
                      <div className="driver-icon"><CarIcon size={24} /></div>
                    </div>
                    <div className="driver-marker" style={{ top: '60%', left: '40%' }}>
                      <div className="driver-icon"><CarIcon size={24} /></div>
                    </div>
                    <div className="driver-marker" style={{ top: '35%', left: '25%' }}>
                      <div className="driver-icon"><CarIcon size={24} /></div>
                    </div>
                    <div className="driver-marker" style={{ top: '55%', left: '70%' }}>
                      <div className="driver-icon"><CarIcon size={24} /></div>
                    </div>

                    {/* Current location marker */}
                    <div className="current-location" style={{ top: '50%', left: '50%' }}>
                      <div className="location-pin">
                        <div className="pin-dot"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== HOW IT WORKS ===== */}
        <div className="section how-it-works">
          <div className="container">
            <h3>How SwiftGo Works</h3>
            <div className="steps-container">
              <div className="step">
                <div className="step-number">1</div>
                <div className="step-content">
                  <div className="step-icon"><LocationIcon size={40} /></div>
                  <div className="step-title">Set Pickup</div>
                  <div className="step-description">Choose your pickup location</div>
                </div>
              </div>

              <div className="step">
                <div className="step-number">2</div>
                <div className="step-content">
                  <div className="step-icon"><CarIcon size={40} /></div>
                  <div className="step-title">Book Ride</div>
                  <div className="step-description">Select your preferred ride</div>
                </div>
              </div>

              <div className="step">
                <div className="step-number">3</div>
                <div className="step-content">
                  <div className="step-icon"><CheckIcon size={40} /></div>
                  <div className="step-title">Arrive Safe</div>
                  <div className="step-description">Reach your destination safely</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== TESTIMONIALS ===== */}
        <div className="section testimonials">
          <div className="container">
            <h3>What Our Users Say</h3>
            <div className="testimonial-cards">
              <div className="testimonial-card">
                <div className="testimonial-content">
                  "SwiftGo has made my daily commute so much easier. Reliable and affordable!"
                </div>
                <div className="testimonial-author">
                  <div className="author-avatar">JD</div>
                  <div className="author-info">
                    <div className="author-name">John Doe</div>
                    <div className="author-rating">★★★★★</div>
                  </div>
                </div>
              </div>

              <div className="testimonial-card">
                <div className="testimonial-content">
                  "The drivers are professional and the app is super easy to use. Highly recommended!"
                </div>
                <div className="testimonial-author">
                  <div className="author-avatar">SM</div>
                  <div className="author-info">
                    <div className="author-name">Sarah Miller</div>
                    <div className="author-rating">★★★★★</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  );
}
