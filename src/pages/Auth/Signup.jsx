import "../../styles/global.css";
import "../../styles/auth.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { RiderAuthIcon, DriverAuthIcon, PhoneIcon } from "../../components/icons/AuthIcons";
import { useAuth } from "../../contexts/AuthContext";

export default function Signup() {
  const navigate = useNavigate();
  const { sendOTP } = useAuth();

  const [userType, setUserType] = useState('rider');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91'); // Default to India
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleContinue = async () => {
    setError('');

    // Validate name
    if (!name || name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters)');
      return;
    }

    // Validate phone number
    if (!phone || phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    // Validate only digits
    if (!/^[0-9]{10}$/.test(phone)) {
      setError('Phone number should contain only digits');
      return;
    }

    // Validate email if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    
    // Combine country code with phone number
    const fullPhone = countryCode + phone;
    
    // Send OTP via API
    const result = await sendOTP(fullPhone);
    
    setLoading(false);

    if (result.success) {
      // Store signup data for OTP verification
      localStorage.setItem('signupData', JSON.stringify({
        userType,
        phone: fullPhone, // Store full phone with country code
        name: name.trim(),
        email: email.trim(),
        countryCode,
        isSignup: true
      }));
      navigate("/signup-otp");
    } else {
      setError(result.error || 'Failed to send OTP. Please try again.');
    }
  };

  return (
    <div className="app">
      <div className={`auth-container ${userType === 'driver' ? 'driver-theme' : ''}`}>
        <div className="auth-header">
          <h2>Create Account</h2>
          <p className="auth-subtitle">Sign up to get started</p>
        </div>

        <div className="auth-form">
          {/* User type selection */}
          <div className="user-type-selection">
            <h3>I want to be a</h3>
            <div className="user-type-options">
              <button
                className={`user-type-btn ${userType === 'rider' ? 'selected' : ''}`}
                onClick={() => setUserType('rider')}
              >
                <div className="user-type-icon">
                  <RiderAuthIcon size={48} className={userType === 'rider' ? 'text-primary' : 'text-gray'} />
                </div>
                <div className="user-type-label">Rider</div>
              </button>

              <button
                className={`user-type-btn ${userType === 'driver' ? 'selected' : ''}`}
                onClick={() => setUserType('driver')}
              >
                <div className="user-type-icon">
                  <DriverAuthIcon size={48} className={userType === 'driver' ? 'text-primary' : 'text-gray'} />
                </div>
                <div className="user-type-label">Driver</div>
              </button>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="name">Full Name *</label>
            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="email">Email (Optional)</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="phone">Phone Number *</label>
            <div className="phone-input-wrapper">
              <div className="input-icon">
                <PhoneIcon size={20} />
              </div>
              <select 
                className="country-code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
              >
                <option>+91</option>
                <option>+1</option>
                <option>+44</option>
                <option>+61</option>
              </select>
              <input
                id="phone"
                type="tel"
                placeholder="Enter 10-digit phone number"
                maxLength="10"
                value={phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setPhone(value);
                }}
              />
            </div>
            <p style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '4px' }}>
              Example: 9876543210 (without country code)
            </p>
            {error && <p style={{ color: 'red', fontSize: '14px', marginTop: '8px' }}>{error}</p>}
          </div>

          <button
            className="btn-primary"
            onClick={handleContinue}
            disabled={loading}
          >
            {loading ? 'Sending OTP...' : 'Continue'}
          </button>

          <div className="auth-footer">
            <p>Already have an account? <a href="/login" onClick={(e) => {e.preventDefault(); navigate('/login');}}>Login</a></p>
            <p style={{marginTop: '12px', fontSize: '13px', color: 'var(--gray-500)'}}>
              By signing up, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
