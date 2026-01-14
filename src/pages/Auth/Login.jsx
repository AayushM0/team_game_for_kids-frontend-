import "../../styles/global.css";
import "../../styles/auth.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { PhoneIcon } from "../../components/icons/AuthIcons";
import { useAuth } from "../../contexts/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { sendOTP, checkUserExists } = useAuth();

  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+91'); // Default to India
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleContinue = async () => {
    setError('');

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
    
    setLoading(true);
    
    // Combine country code with phone number
    const fullPhone = countryCode + phone;
    
    // Check if user exists
    const userExists = await checkUserExists(fullPhone);
    
    if (!userExists) {
      setLoading(false);
      setError('Account not found. Please sign up first.');
      setTimeout(() => {
        navigate('/signup');
      }, 2000);
      return;
    }
    
    // Send OTP via API
    const result = await sendOTP(fullPhone);
    
    setLoading(false);

    if (result.success) {
      // Store full phone number for OTP verification (login flow)
      localStorage.setItem('loginPhone', fullPhone);
      localStorage.setItem('countryCode', countryCode);
      localStorage.setItem('isLogin', 'true');
      navigate("/login-otp");
    } else {
      setError(result.error || 'Failed to send OTP. Please try again.');
    }
  };

  return (
    <div className="app">
      <div className="auth-container">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Login to your account</p>
        </div>

        <div className="auth-form">
          <div className="input-group">
            <label htmlFor="phone">Phone Number</label>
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
                  // Only allow digits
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
            <p>Don't have an account? <a href="/signup" onClick={(e) => {e.preventDefault(); navigate('/signup');}}>Sign up</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
