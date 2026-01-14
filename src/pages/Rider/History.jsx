import "../../styles/global.css";
import "../../styles/header.css";
import "../../styles/history.css";
import { useEffect } from "react";
import { useRide } from "../../contexts/RideContext";

export default function History() {
  const { rideHistory, getRideHistory, loading } = useRide();

  useEffect(() => {
    getRideHistory();
  }, []);

  return (
    <div className="app">
      {/* ===== HEADER ===== */}
      <div className="header">
        <span className="header-icon" onClick={() => window.history.back()}>←</span>
        <h3>Travel History</h3>
        <span className="header-icon">🔍</span>
      </div>

      <div className="container">
        {loading ? (
          <p>Loading ride history...</p>
        ) : rideHistory.length > 0 ? (
          <div className="history-list">
            {rideHistory.map((ride) => (
              <div key={ride._id} className="history-card">
                <div className="ride-header">
                  <div className="ride-date">
                    {new Date(ride.createdAt).toLocaleString()}
                  </div>
                  <div className="ride-amount">
                    ₹{ride.fare?.toFixed(2) || '0.00'}
                  </div>
                </div>
                
                <div className="ride-route">
                  <div className="route-indicator">
                    <div className="dot pickup"></div>
                    <div className="line"></div>
                    <div className="dot destination"></div>
                  </div>
                  <div className="route-details">
                    <div className="route-from">{ride.pickup?.address || 'Pickup'}</div>
                    <div className="route-to">{ride.destination?.address || 'Destination'}</div>
                  </div>
                </div>
                
                <div className="ride-info">
                  <div className="info-item">
                    <span className="info-label">Driver</span>
                    <span className="info-value">{ride.driverId?.name || 'Driver'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Status</span>
                    <span className="info-value" style={{ 
                      color: ride.status === 'completed' ? '#28a745' : '#dc3545',
                      textTransform: 'capitalize'
                    }}>
                      {ride.status}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Distance</span>
                    <span className="info-value">
                      {ride.distance ? `${(ride.distance / 1000).toFixed(1)} km` : 'N/A'}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Duration</span>
                    <span className="info-value">
                      {ride.duration ? `${Math.round(ride.duration / 60)} min` : 'N/A'}
                    </span>
                  </div>
                </div>
                
                <div className="ride-rating">
                  <div className="rating-stars">
                    {'★'.repeat(ride.rating || 5) + '☆'.repeat(5 - (ride.rating || 5))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', padding: '20px' }}>No ride history yet</p>
        )}
      </div>
    </div>
  );
}
