import "../../styles/global.css";
import "../../styles/auth.css";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";

export default function SignupOtp() {
  const navigate = useNavigate();
  const { verifyOTP, sendOTP } = useAuth();

  const [signupData, setSignupData] = useState(null);
  const [otp, setOtp] = useState('');
  
  // Driver-specific fields
  const [vehicleType, setVehicleType] = useState('city');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');
  const [city, setCity] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    // Load signup data
    const data = localStorage.getItem('signupData');
    if (!data) {
      navigate('/signup');
      return;
    }
    
    const parsed = JSON.parse(data);
    if (!parsed.isSignup) {
      navigate('/signup');
      return;
    }
    
    setSignupData(parsed);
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

    if (!signupData) {
      setError('Session expired. Please try again.');
      navigate('/signup');
      return;
    }

    // Validate OTP
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    // Validate driver-specific fields
    if (signupData.userType === 'driver') {
      if (!vehicleModel || vehicleModel.trim().length < 2) {
        setError('Please enter vehicle model');
        return;
      }
      if (!vehiclePlate || vehiclePlate.trim().length < 3) {
        setError('Please enter vehicle plate number');
        return;
      }
      if (!vehicleColor || vehicleColor.trim().length < 2) {
        setError('Please enter vehicle color');
        return;
      }
      if (!city || city.trim().length < 2) {
        setError('Please enter your city');
        return;
      }
    }

    setLoading(true);

    // Prepare user data
    const userData = {
      phone: signupData.phone,
      otp,
      role: signupData.userType,
      name: signupData.name,
      email: signupData.email || undefined,
    };

    // Add driver-specific data
    if (signupData.userType === 'driver') {
      userData.vehicle = {
        type: vehicleType,
        model: vehicleModel.trim(),
        plate: vehiclePlate.trim().toUpperCase(),
        color: vehicleColor.trim(),
      };
      userData.city = city.trim();
    }

    // Verify OTP and create account
    const result = await verifyOTP(
      userData.phone, 
      userData.otp, 
      userData.role, 
      userData.name,
      userData
    );

    setLoading(false);

    if (result.success) {
      // Clear signup data
      localStorage.removeItem('signupData');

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
    if (!canResend || !signupData) return;

    setError('');
    setLoading(true);

    const result = await sendOTP(signupData.phone);

    setLoading(false);

    if (result.success) {
      setCountdown(30);
      setCanResend(false);
    } else {
      setError(result.error || 'Failed to resend OTP');
    }
  };

  if (!signupData) {
    return <div>Loading...</div>;
  }

  return (
    <div className="app">
      <div className={`auth-container ${signupData.userType === 'driver' ? 'driver-theme' : ''}`}>
        <div className="auth-header">
          <h2>Verify Your Account</h2>
          <p className="auth-subtitle">Enter the 6-digit code sent to {signupData.phone}</p>
        </div>
        
        <div className="auth-form">
          <div className="input-group">
            <label htmlFor="otp">Verification Code *</label>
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

          {/* Driver-specific fields */}
          {signupData.userType === 'driver' && (
            <>
              <div className="input-group">
                <label htmlFor="city">City *</label>
                <input 
                  id="city" 
                  type="text" 
                  placeholder="e.g., New York" 
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="vehicleType">Vehicle Type *</label>
                <select 
                  id="vehicleType"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="form-select"
                >
                  <option value="lite">Swift Lite (Budget Scooter)</option>
                  <option value="city">Swift City (Standard Scooter)</option>
                  <option value="plus">Swift Plus (Premium Scooter)</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="vehicleModel">Vehicle Model *</label>
                <input 
                  id="vehicleModel" 
                  type="text" 
                  placeholder="e.g., Toyota Camry" 
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="vehiclePlate">License Plate *</label>
                <input 
                  id="vehiclePlate" 
                  type="text" 
                  placeholder="e.g., ABC-1234" 
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value.toUpperCase())}
                  maxLength="15"
                />
              </div>

              <div className="input-group">
                <label htmlFor="vehicleColor">Vehicle Color *</label>
                <input 
                  id="vehicleColor" 
                  type="text" 
                  placeholder="e.g., Black" 
                  value={vehicleColor}
                  onChange={(e) => setVehicleColor(e.target.value)}
                />
              </div>
            </>
          )}

          {error && <p style={{ color: 'red', fontSize: '14px', marginBottom: '16px' }}>{error}</p>}
          
          <button 
            className="btn-primary"
            onClick={handleVerify}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
          
          <div className="auth-footer">
            <p>
              <a href="/signup" onClick={(e) => {e.preventDefault(); navigate('/signup');}}>
                ← Back to signup
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
