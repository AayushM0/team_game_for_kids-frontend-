import "../../styles/global.css";
import "../../styles/searching.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useRide } from "../../contexts/RideContext";
import socketService from "../../services/socket";

export default function Searching() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentRide, getRideDetails, cancelRide } = useRide();
  const [searching, setSearching] = useState(true);

  const { rideId } = location.state || {};

  useEffect(() => {
    // Listen for driver matched via WebSocket
    socketService.onRideMatched((data) => {
      console.log('Driver matched, navigating to trip page');
      setSearching(false);
      // Navigate to trip page after driver accepts
      setTimeout(() => {
        navigate("/trip", { state: { rideId: data.rideId } });
      }, 1000);
    });

    // Fallback: Check ride status periodically
    const checkRideStatus = setInterval(async () => {
      if (rideId) {
        const result = await getRideDetails(rideId);
        if (result.success && result.ride.status === 'accepted') {
          setSearching(false);
          clearInterval(checkRideStatus);
          navigate("/trip", { state: { rideId } });
        }
      }
    }, 3000);

    // Timeout after 60 seconds
    const timeout = setTimeout(() => {
      setSearching(false);
      clearInterval(checkRideStatus);
      alert('No drivers available at the moment. Please try again.');
      navigate("/rider-home");
    }, 60000);

    return () => {
      clearInterval(checkRideStatus);
      clearTimeout(timeout);
      socketService.offRideMatched();
    };
  }, [rideId]);

  const handleCancel = async () => {
    if (rideId) {
      await cancelRide(rideId);
    }
    navigate("/rider-home");
  };

  return (
    <div className="app">
      {/* ===== HEADER ===== */}
      <div className="header">
        <span className="header-icon" onClick={handleCancel}>←</span>
        <h3>{searching ? 'Searching for Drivers' : 'Driver Found!'}</h3>
        <span className="header-icon">•••</span>
      </div>

      <div className="container">
        <div className="searching-content">
          <div className="searching-header">
            <h3>Locating nearby drivers</h3>
            <p className="searching-subtitle">We're finding the best available driver for your trip</p>
          </div>
          
          <div className="driver-search-visual">
            <div className="search-circle">
              <div className="search-icon">🚗</div>
              <div className="search-animation">
                <div className="pulse-ring"></div>
                <div className="pulse-ring"></div>
                <div className="pulse-ring"></div>
              </div>
            </div>
          </div>
          
          <div className="search-progress">
            <div className="progress-step active">
              <div className="step-icon">🔍</div>
              <div className="step-text">Searching</div>
            </div>
            <div className="progress-step">
              <div className="step-icon">🤝</div>
              <div className="step-text">Matching</div>
            </div>
            <div className="progress-step">
              <div className="step-icon">✅</div>
              <div className="step-text">Confirmed</div>
            </div>
          </div>
          
          <div className="search-stats">
            <div className="stat-item">
              <div className="stat-value">12</div>
              <div className="stat-label">Drivers nearby</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">2.4 min</div>
              <div className="stat-label">Avg. response</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">4.9★</div>
              <div className="stat-label">Avg. rating</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
