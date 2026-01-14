import "../../styles/global.css";
import "../../styles/auth.css";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";

export default function Otp() {
  const navigate = useNavigate();
  const { verifyOTP, sendOTP } = useAuth();

  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleVerify = async () => {
    setError('');

    // Validate name
    if (!name || name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters)');
      return;
    }

    // Validate OTP
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    const phone = localStorage.getItem('pendingPhone');
    const userType = localStorage.getItem('userType');

    if (!phone || !userType) {
      setError('Session expired. Please try again.');
      navigate('/login');
      return;
    }

    setLoading(true);

    // Verify OTP via API
    const result = await verifyOTP(phone, otp, userType, name.trim());

    setLoading(false);

    if (result.success) {
      // Clear pending phone and user type
      localStorage.removeItem('pendingPhone');
      localStorage.removeItem('userType');

      // Navigate based on user role
      if (result.user.role === 'driver' || userType === 'driver') {
        navigate('/driver-home');
      } else {
        navigate('/rider-home');
      }
    } else {
      setError(result.error || 'Invalid OTP. Please try again.');
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    const phone = localStorage.getItem('pendingPhone');
    if (!phone) {
      setError('Session expired. Please try again.');
      navigate('/login');
      return;
    }

    setError('');
    setLoading(true);

    const result = await sendOTP(phone);

    setLoading(false);

    if (result.success) {
      setCountdown(30);
      setCanResend(false);
    } else {
      setError(result.error || 'Failed to resend OTP');
    }
  };

  return (
    <div className="app">
      <div className="auth-container">
        <div className="auth-header">
          <h2>Verify Your Account</h2>
          <p className="auth-subtitle">Enter the 6-digit code sent to your phone</p>
        </div>
        
        <div className="auth-form">
          <div className="input-group">
            <label htmlFor="name">Your Name</label>
            <input 
              id="name" 
              type="text" 
              placeholder="Enter your full name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="otp">Verification Code</label>
            <div className="otp-input-container">
              <input 
                id="otp" 
                type="text" 
                placeholder="0 0 0 0 0 0" 
                maxLength="6"
                className="otp-input"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            {error && <p style={{ color: 'red', fontSize: '14px', marginTop: '8px' }}>{error}</p>}
            <p className="otp-hint">
              Didn't receive a code? {' '}
              <a 
                href="#" 
                className="resend-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleResend();
                }}
                style={{ 
                  pointerEvents: canResend ? 'auto' : 'none',
                  opacity: canResend ? 1 : 0.5
                }}
              >
                Resend
              </a>
            </p>
          </div>
          
          <button 
            className="btn-primary"
            onClick={handleVerify}
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
          
          <div className="auth-footer">
            <p>
              Resend code in <span className="countdown">
                00:{countdown.toString().padStart(2, '0')}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
