import "../../styles/global.css";
import "../../styles/driver-trip.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "../../components/Header";
import { useRide } from "../../contexts/RideContext";
import MapWithRoute from "../../components/MapWithRoute";

export default function DriverTrip() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentRide, getRideDetails, startRide, completeRide, updateDriverLocation } = useRide();
  const [ride, setRide] = useState(null);
  const [tripStatus, setTripStatus] = useState('accepted'); // accepted, in-progress, completed
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);

  const { rideId } = location.state || {};

  useEffect(() => {
    // Fetch ride details
    if (rideId) {
      // Store rideId in localStorage for refresh recovery
      localStorage.setItem('currentDriverRideId', rideId);
      getRideDetails(rideId).then(result => {
        if (result.success) {
          setRide(result.ride);
          setTripStatus(result.ride.status);
        }
      });
    } else if (currentRide) {
      setRide(currentRide);
      setTripStatus(currentRide.status);
    } else {
      // Try to recover from localStorage on refresh
      const savedRideId = localStorage.getItem('currentDriverRideId');
      if (savedRideId) {
        getRideDetails(savedRideId).then(result => {
          if (result.success) {
            setRide(result.ride);
            setTripStatus(result.ride.status);
          } else {
            // Ride not found, navigate back
            navigate('/driver-home');
          }
        });
      } else {
        // No ride data available
        navigate('/driver-home');
      }
    }

    // Send initial location immediately
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          updateDriverLocation(pos.coords.latitude, pos.coords.longitude);
          console.log('Initial driver location sent:', pos.coords.latitude, pos.coords.longitude);
        },
        (error) => {
          console.error('Error getting initial driver location:', error);
        }
      );
    }

    // Update driver location periodically
    const locationInterval = setInterval(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            updateDriverLocation(pos.coords.latitude, pos.coords.longitude);
            console.log('Driver location updated during trip:', pos.coords.latitude, pos.coords.longitude);
          },
          (error) => {
            console.error('Error updating driver location:', error);
          }
        );
      }
    }, 10000); // Update every 10 seconds

    return () => clearInterval(locationInterval);
  }, [rideId]);

  const handleStartTrip = async () => {
    if (!ride?._id) return;

    const result = await startRide(ride._id);
    if (result.success) {
      setTripStatus('ongoing');
      // Preserve the populated rider details from the previous ride state
      setRide(prevRide => ({
        ...result.ride,
        riderId: prevRide.riderId, // Keep populated rider info
        rideType: prevRide.rideType,
        fare: prevRide.fare,
        distance: prevRide.distance,
        duration: prevRide.duration,
        pickup: prevRide.pickup,
        destination: prevRide.destination,
        polyline: prevRide.polyline
      }));
    } else {
      alert(result.error || 'Failed to start trip');
    }
  };

  const handleCompleteTrip = async () => {
    if (!ride?._id) return;

    const result = await completeRide(ride._id);
    if (result.success) {
      localStorage.removeItem('currentDriverRideId');
      alert('Trip completed successfully!');
      navigate("/driver-home");
    } else {
      alert(result.error || 'Failed to complete trip');
    }
  };

  return (
    <div className="app">
      <Header title="Active Trip" />

      <div className="container">
        {/* ===== MAP WITH ROUTE ===== */}
        {ride && (
          <div style={{ height: '300px', width: '100%', marginBottom: '20px' }}>
            <MapWithRoute
              pickupLocation={ride.pickup}
              destinationLocation={ride.destination}
              routeCoordinates={ride.polyline}
            />
          </div>
        )}

        {ride ? (
          <>
            {/* ===== PASSENGER INFO ===== */}
            <div className="card passenger-card">
              <div className="passenger-header">
                <div className="passenger-avatar">
                  {ride.riderId?.name?.charAt(0).toUpperCase() || 'R'}
                </div>
                <div className="passenger-details">
                  <div className="passenger-name">{ride.riderId?.name || 'Rider'}</div>
                  <div className="passenger-rating">
                    <span className="rating-stars">★★★★★</span>
                    <span className="rating-value">
                      {ride.riderId?.rating?.toFixed(1) || '5.0'}
                    </span>
                  </div>
                </div>
                <div className="passenger-actions">
                  <button className="btn-outline" onClick={() => setShowCallModal(true)}>
                    Call
                  </button>
                </div>
              </div>
              
              {/* Additional Rider Details */}
              <div style={{ 
                marginTop: '16px', 
                paddingTop: '16px', 
                borderTop: '1px solid var(--gray-200)',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px'
              }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>Phone</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{ride.riderId?.phone || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>Ride Type</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '600', textTransform: 'capitalize' }}>{ride.rideType || 'city'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>Fare</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--primary)' }}>₹{ride.fare?.toFixed(2) || '0.00'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>Distance</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{ride.distance ? `${(ride.distance / 1000).toFixed(1)} km` : 'N/A'}</div>
                </div>
              </div>
            </div>

            {/* ===== TRIP PROGRESS ===== */}
            <div className="card trip-progress">
              <div className="progress-header">
                <h4>
                  {tripStatus === 'accepted' ? 'Pickup passenger' : 
                   tripStatus === 'ongoing' ? 'On the way to destination' : 
                   'Trip completed'}
                </h4>
                <div className="eta">
                  {ride.duration 
                    ? `${Math.round(ride.duration / 60)} min` 
                    : 'Calculating...'}
                </div>
              </div>
              
              <div className="trip-route">
                <div className="route-item">
                  <div className="route-dot pickup"></div>
                  <div className="route-info">
                    <div className="route-type">Pickup</div>
                    <div className="route-address">{ride.pickup?.address || 'Pickup Location'}</div>
                  </div>
                </div>
                
                <div className="route-line"></div>
                
                <div className="route-item">
                  <div className="route-dot destination"></div>
                  <div className="route-info">
                    <div className="route-type">Destination</div>
                    <div className="route-address">{ride.destination?.address || 'Destination'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* ===== TRIP ACTIONS ===== */}
            <div className="trip-actions">
              <button className="btn-outline" onClick={() => setShowSupportModal(true)}>
                Contact Support
              </button>
              {tripStatus === 'accepted' && (
                <button className="btn-primary" onClick={handleStartTrip}>
                  Start Trip
                </button>
              )}
              {tripStatus === 'ongoing' && (
                <button className="btn-primary" onClick={handleCompleteTrip}>
                  Complete Trip
                </button>
              )}
            </div>
          </>
        ) : (
          <p>Loading trip details...</p>
        )}
      </div>

      {/* Contact Support Modal */}
      {showSupportModal && (
        <div className="modal-overlay" onClick={() => setShowSupportModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Contact Support</h3>
              <button className="modal-close" onClick={() => setShowSupportModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '16px', color: 'var(--gray-600)' }}>
                Need help? Our support team is here for you 24/7.
              </p>
              <div style={{ 
                padding: '16px', 
                backgroundColor: 'var(--gray-50)', 
                borderRadius: '8px',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '4px' }}>
                  Support Hotline
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>
                  1-800-RIDE-HELP
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginTop: '4px' }}>
                  (1-800-743-3435)
                </div>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                Available 24 hours a day, 7 days a week
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn-primary" onClick={() => setShowSupportModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Call Passenger Modal */}
      {showCallModal && ride && (
        <div className="modal-overlay" onClick={() => setShowCallModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Contact Passenger</h3>
              <button className="modal-close" onClick={() => setShowCallModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem',
                  fontWeight: '600',
                  margin: '0 auto 12px'
                }}>
                  {ride.riderId?.name?.charAt(0).toUpperCase() || 'R'}
                </div>
                <h4 style={{ margin: '0 0 4px 0' }}>{ride.riderId?.name || 'Passenger'}</h4>
                <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                  ★ {ride.riderId?.rating?.toFixed(1) || '5.0'}
                </div>
              </div>
              
              <div style={{ 
                padding: '16px', 
                backgroundColor: 'var(--gray-50)', 
                borderRadius: '8px',
                marginBottom: '16px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '4px' }}>
                  Phone Number
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--dark)' }}>
                  {ride.riderId?.phone || 'Not available'}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-outline" 
                onClick={() => setShowCallModal(false)}
                style={{ marginRight: '8px' }}
              >
                Cancel
              </button>
              <button 
                className="btn-primary"
                onClick={() => {
                  if (ride.riderId?.phone) {
                    window.location.href = `tel:${ride.riderId.phone}`;
                  }
                }}
              >
                📞 Call Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
