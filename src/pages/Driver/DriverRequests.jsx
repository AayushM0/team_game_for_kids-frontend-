import "../../styles/global.css";
import "../../styles/driver-requests.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { useRide } from "../../contexts/RideContext";
import socketService from "../../services/socket";

export default function DriverRequests() {
  const navigate = useNavigate();
  const { rideRequests, getRideRequests, acceptRide } = useRide();
  const [loading, setLoading] = useState(false);
  const isOnline = JSON.parse(localStorage.getItem('driverIsOnline') || 'true');

  useEffect(() => {
    // Fetch existing ride requests
    getRideRequests();

    // Listen for new ride requests via WebSocket
    socketService.onRideRequest((data) => {
      // New ride request will be added by context
      getRideRequests(); // Refresh the list
    });

    return () => {
      socketService.offRideRequest();
    };
  }, []);

  if (!isOnline) {
    return (
      <div className="app">
        <Header title="Active Requests" />
        <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>😴</div>
          <h3>You are currently Offline</h3>
          <p style={{ color: 'var(--gray-500)', marginBottom: '24px' }}>Go online to receive ride requests.</p>
          <button
            className="btn-primary"
            onClick={() => navigate("/driver-home")}
            style={{ padding: '12px 24px', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: 'white', fontWeight: '600' }}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleAcceptRide = async (rideId) => {
    setLoading(true);
    const result = await acceptRide(rideId);
    setLoading(false);

    if (result.success) {
      navigate("/driver-trip", { state: { rideId } });
    } else {
      alert(result.error || 'Failed to accept ride');
    }
  };

  return (
    <div className="app">
      <Header title={`Active Requests (${rideRequests.length})`} />

      <div className="container">
        {rideRequests.length > 0 ? (
          <div className="request-list">
            {rideRequests.map((ride, index) => (
              <div key={ride._id} className={`request-card ${index === 0 ? 'active' : ''}`}>
                <div className="request-header">
                  <h4>{index === 0 ? 'New Ride Request' : 'Ride Request'}</h4>
                  <div className="request-time">
                    {new Date(ride.createdAt).toLocaleTimeString()}
                  </div>
                </div>

                <div className="request-route">
                  <div className="route-indicator">
                    <div className="dot pickup"></div>
                    <div className="line"></div>
                    <div className="dot destination"></div>
                  </div>
                  <div className="route-details">
                    <div className="route-from">
                      <strong>{ride.pickup?.address || 'Pickup Location'}</strong>
                      <span className="route-label">Pickup</span>
                    </div>
                    <div className="route-to">
                      <strong>{ride.destination?.address || 'Destination'}</strong>
                      <span className="route-label">Destination</span>
                    </div>
                  </div>
                </div>

                <div className="request-info">
                  <div className="info-item">
                    <span className="info-label">Fare</span>
                    <span className="info-value">₹{ride.fare?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Distance</span>
                    <span className="info-value">
                      {ride.distance ? `${(ride.distance / 1000).toFixed(1)} km` : 'N/A'}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Type</span>
                    <span className="info-value">
                      {ride.rideType || 'Economy'}
                    </span>
                  </div>
                </div>

                <div className="request-actions">
                  <button 
                    className="btn-outline" 
                    onClick={() => navigate("/driver-home")}
                    disabled={loading}
                  >
                    Decline
                  </button>
                  <button 
                    className="btn-success" 
                    onClick={() => handleAcceptRide(ride._id)}
                    disabled={loading}
                  >
                    {loading ? 'Accepting...' : 'Accept Ride'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>No active ride requests at the moment</p>
          </div>
        )}
      </div>
    </div>
  );
}
