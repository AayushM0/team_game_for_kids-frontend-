import "../../styles/global.css";
import "../../styles/trip.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useRide } from "../../contexts/RideContext";
import socketService from "../../services/socket";
import MapWithRoute from "../../components/MapWithRoute";

export default function Trip() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentRide, getRideDetails, driverLocation } = useRide();
  const [ride, setRide] = useState(null);
  const [tripStartNotification, setTripStartNotification] = useState(false);

  const { rideId } = location.state || {};

  useEffect(() => {
    // Fetch ride details
    if (rideId) {
      // Store rideId in localStorage for refresh recovery
      localStorage.setItem('currentRideId', rideId);
      getRideDetails(rideId).then(result => {
        if (result.success) {
          setRide(result.ride);
        }
      });
    } else if (currentRide) {
      setRide(currentRide);
    } else {
      // Try to recover from localStorage on refresh
      const savedRideId = localStorage.getItem('currentRideId');
      if (savedRideId) {
        getRideDetails(savedRideId).then(result => {
          if (result.success) {
            setRide(result.ride);
          } else {
            // Ride not found, navigate back
            navigate('/rider-home');
          }
        });
      } else {
        // No ride data available
        navigate('/rider-home');
      }
    }

    // Listen for ride status updates via WebSocket
    socketService.onTripUpdate((data) => {
      console.log('Trip update received:', data);
      
      // Update ride state
      setRide(prev => {
        const updatedRide = { ...prev, ...data };
        
        // If trip just started, show notification
        if (data.status === 'ongoing' && prev?.status !== 'ongoing') {
          console.log('Trip started! Showing notification...');
          setTripStartNotification(true);
          setTimeout(() => setTripStartNotification(false), 4000);
        }
        
        // If ride is completed, navigate to payment screen and clear localStorage
        if (data.status === 'completed') {
          localStorage.removeItem('currentRideId');
          setTimeout(() => {
            navigate("/ride-completed", { 
              state: { 
                rideId: data.rideId || rideId,
                driverPhone: data.driverPhone || 'N/A',
                fare: data.fare || 0
              } 
            });
          }, 1000);
        }
        
        return updatedRide;
      });
    });

    // Listen for ride completed event (alternative trigger)
    const handleRideCompleted = (event) => {
      const { rideId: eventRideId, driverPhone, fare } = event.detail;
      setTimeout(() => {
        navigate("/ride-completed", { 
          state: { 
            rideId: eventRideId,
            driverPhone,
            fare
          } 
        });
      }, 1000);
    };

    window.addEventListener('rideCompleted', handleRideCompleted);

    socketService.onDriverLocationUpdate((data) => {
      // Driver location updates handled by context
      console.log('Driver location update:', data);
    });

    return () => {
      socketService.offTripUpdate();
      socketService.offDriverLocationUpdate();
      window.removeEventListener('rideCompleted', handleRideCompleted);
    };
  }, [rideId, navigate]);

  return (
    <div className="app">
      {/* ===== HEADER ===== */}
      <div className="header">
        <span className="header-icon" onClick={() => window.history.back()}>←</span>
        <h3>Active Trip</h3>
        <span className="header-icon">•••</span>
      </div>

      {/* Trip Start Notification */}
      {tripStartNotification && (
        <div style={{
          position: 'fixed',
          top: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: '#10B981',
          color: 'white',
          padding: '12px 24px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          fontWeight: '600',
          animation: 'slideDown 0.3s ease-out',
        }}>
          🚗 Driver has started your trip!
        </div>
      )}

      <div className="container">
        {/* ===== MAP WITH ROUTE ===== */}
        {ride && (
          <div style={{ height: '300px', width: '100%', marginBottom: '20px' }}>
            <MapWithRoute
              pickupLocation={ride.pickup}
              destinationLocation={ride.destination}
              driverLocation={driverLocation}
              routeCoordinates={ride.polyline}
            />
          </div>
        )}

        {ride ? (
          <>
            {/* ===== DRIVER INFO ===== */}
            <div className="card driver-card">
              <div className="driver-header">
                <div className="driver-avatar">
                  {ride.driverId?.name?.charAt(0).toUpperCase() || 'D'}
                </div>
                <div className="driver-details">
                  <div className="driver-name">{ride.driverId?.name || 'Driver'}</div>
                  <div className="driver-rating">
                    <span className="rating-stars">★★★★★</span>
                    <span className="rating-value">{ride.driverId?.rating?.toFixed(1) || '5.0'}</span>
                  </div>
                </div>
                <div className="driver-actions">
                  <button 
                    className="btn-outline"
                    onClick={() => {
                      if (ride.driverId?.phone) {
                        window.location.href = `tel:${ride.driverId.phone}`;
                      } else {
                        alert('Driver phone number not available');
                      }
                    }}
                  >
                    Call
                  </button>
                </div>
              </div>
              
              <div className="driver-vehicle">
                <div className="vehicle-info">
                  <span className="vehicle-model">{ride.driverDetails?.vehicle?.model || 'Electric Scooter'}</span>
                  <span className="vehicle-plate">{ride.driverDetails?.vehicle?.plate || 'N/A'}</span>
                </div>
                <div className="vehicle-color">{ride.driverDetails?.vehicle?.color || 'Color'}</div>
              </div>
              
              {/* Additional Driver Details */}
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
                  <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{ride.driverId?.phone || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>Scooter Brand</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{ride.driverDetails?.vehicle?.brand || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>Battery</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '600', color: ride.driverDetails?.vehicle?.batteryLevel > 50 ? '#10B981' : '#F59E0B' }}>
                    {ride.driverDetails?.vehicle?.batteryLevel ? `${ride.driverDetails.vehicle.batteryLevel}%` : 'N/A'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>Vehicle No.</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{ride.driverDetails?.vehicle?.plate || 'N/A'}</div>
                </div>
              </div>
            </div>

            {/* ===== TRIP PROGRESS ===== */}
            <div className="card trip-progress">
              <div className="progress-header">
                <h4>{ride.status === 'ongoing' ? 'In Progress' : 'On the way'}</h4>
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
            {ride.status === 'completed' && (
              <div className="trip-actions">
                <button className="btn-primary" onClick={() => navigate("/ride-completed", { state: { rideId: ride._id } })}>
                  Rate Your Ride
                </button>
              </div>
            )}
          </>
        ) : (
          <p>Loading trip details...</p>
        )}
      </div>
    </div>
  );
}
