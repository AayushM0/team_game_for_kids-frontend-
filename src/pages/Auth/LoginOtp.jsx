import "../../styles/global.css";
import "../../styles/auth.css";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";

export default function LoginOtp() {
  const navigate = useNavigate();
  const { verifyLoginOTP, sendOTP } = useAuth();

  const [otp, setOtp] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    // Check if login flow
    const isLogin = localStorage.getItem('isLogin');
    const loginPhone = localStorage.getItem('loginPhone');
    
    if (!isLogin || !loginPhone) {
      navigate('/login');
      return;
    }
    
    setPhone(loginPhone);
  }, [navigate]);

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

    if (!phone) {
      setError('Session expired. Please try again.');
      navigate('/login');
      return;
    }

    // Validate OTP
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);

    // Verify OTP for login (no additional data needed)
    const result = await verifyLoginOTP(phone, otp);

    setLoading(false);

    if (result.success) {
      // Clear login data
      localStorage.removeItem('loginPhone');
      localStorage.removeItem('isLogin');

      // Navigate based on user role
      if (result.user.role === 'driver') {
        navigate('/driver-home');
      } else {
        navigate('/rider-home');
      }
    } else {
      setError(result.error || 'Invalid OTP. Please try again.');
    }
  };

  const handleResend = async () => {
    if (!canResend || !phone) return;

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
          <h2>Verify OTP</h2>
          <p className="auth-subtitle">Enter the 6-digit code sent to {phone}</p>
        </div>
        
        <div className="auth-form">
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
              {!canResend && <span> in 00:{countdown.toString().padStart(2, '0')}</span>}
            </p>
          </div>
          
          <button 
            className="btn-primary"
            onClick={handleVerify}
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Login'}
          </button>
          
          <div className="auth-footer">
            <p>
              <a href="/login" onClick={(e) => {e.preventDefault(); navigate('/login');}}>
                ← Back to login
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
