import "../../styles/global.css";
import "../../styles/driver-home.css";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { MenuIcon, StarIcon, NavigationIcon, LogoutIcon } from "../../components/icons/RiderIcons";
import ProfileIcon from "../../components/icons/ProfileIcon";
import { EarningsIcon, RequestsIcon, DashboardIcon } from "../../components/icons/DriverIcons";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import { useRide } from "../../contexts/RideContext";
import { useAuth } from "../../contexts/AuthContext";

const EarningsBarChart = ({ weeklyEarnings }) => {
  const data = weeklyEarnings && weeklyEarnings.length > 0 
    ? weeklyEarnings.map(e => e.amount) 
    : [0, 0, 0, 0, 0, 0, 0];
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const max = Math.max(...data, 1); // At least 1 to avoid division by zero
  const width = 320;
  const height = 160; // Increased height for bottom labels
  const padding = 20;
  const barWidth = 24;
  const gap = (width - (padding * 2) - (data.length * barWidth)) / (data.length - 1);

  return (
    <div className="chart-container">
      <svg viewBox={`0 0 ${width} ${height}`} className="bar-chart">
        <defs>
          <linearGradient id="barGradientDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" />
            <stop offset="100%" stopColor="var(--primary-dark)" />
          </linearGradient>
          <linearGradient id="barGradientLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {data.map((val, i) => {
          const x = padding + i * (barWidth + gap);
          const barHeight = (val / max) * (height - padding * 3.5); // Adjusted for bottom labels
          const y = height - barHeight - 25; // Space for bottom labels

          // Determine color based on trend
          const isIncrease = i === 0 || val >= data[i - 1];
          const fillUrl = isIncrease ? "url(#barGradientDark)" : "url(#barGradientLight)";

          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="6"
                fill={fillUrl}
              />
              {/* Value Label (Top) */}
              <text
                x={x + barWidth / 2}
                y={y - 6}
                textAnchor="middle"
                fontSize="12"
                fill="var(--gray-600)"
                fontWeight="600"
                style={{ pointerEvents: 'none' }}
              >
                ₹{val.toFixed(0)}
              </text>
              {/* Day Label (Bottom) */}
              <text
                x={x + barWidth / 2}
                y={height - 5}
                textAnchor="middle"
                fontSize="12"
                fill="var(--gray-400)"
                fontWeight="500"
                style={{ pointerEvents: 'none' }}
              >
                {labels[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default function DriverHome() {
  const navigate = useNavigate();
  const { updateDriverStatus, rideHistory, getRideHistory } = useRide();
  const { user, logout } = useAuth();
  
  // Initialize from localStorage or default to true
  const [isOnline, setIsOnline] = useState(() => {
    const savedStatus = localStorage.getItem('driverIsOnline');
    return savedStatus !== null ? JSON.parse(savedStatus) : true;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [driverStats, setDriverStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Create a function to fetch stats that can be called multiple times
  const fetchDriverStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/driver/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setDriverStats(data);
      }
    } catch (error) {
      console.error('Error fetching driver stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    // Initial fetch of driver stats (includes recent rides)
    fetchDriverStats();
    
    // Set up an event listener for when returning from a completed trip
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // Refetch stats when page becomes visible
        console.log('Page visible - refreshing driver stats');
        fetchDriverStats();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Listen for ride completion events
    const handleRideCompleted = () => {
      console.log('Ride completed - refreshing stats');
      fetchDriverStats();
    };
    
    window.addEventListener('rideCompleted', handleRideCompleted);
    
    // Listen for driver stats update events
    const handleStatsRefresh = () => {
      console.log('Stats refresh triggered - refreshing stats');
      fetchDriverStats();
    };
    
    window.addEventListener('refreshDriverStats', handleStatsRefresh);

    // Sync online status with server on mount
    const syncOnlineStatus = async () => {
      if (isOnline && user && user.role === 'driver') {
        console.log('🔄 Syncing online status with server on page load...');
        // Get location first
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 10000, // Increase timeout
              maximumAge: 30000 // Allow cached location up to 30 seconds old
            });
          });
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          
          // Update server with current online status and location
          const result = await updateDriverStatus(true, location);
          if (!result.success) {
            console.error('Failed to sync online status:', result.error);
            // If sync fails, mark as offline in UI
            setIsOnline(false);
            localStorage.setItem('driverIsOnline', JSON.stringify(false));
          } else {
            console.log('✅ Online status synced with server');
            
            // Also send location via WebSocket to ensure it's in Redis
            import('../../services/socket').then(({ default: socketService }) => {
              socketService.updateDriverLocation(location.lat, location.lng);
              console.log('Initial location sent via socket after sync:', location);
            });
          }
        } catch (error) {
          console.error('Error getting location for sync:', error);
          // If can't get location, mark as offline
          setIsOnline(false);
          localStorage.setItem('driverIsOnline', JSON.stringify(false));
        }
      } else if (!isOnline && user && user.role === 'driver') {
        // If offline in localStorage, make sure server knows too
        await updateDriverStatus(false, null);
      }
    };
    
    syncOnlineStatus();

    // Request location permission and start tracking
    let locationInterval;
    if (navigator.geolocation) {
      // Get initial location
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          console.log('Driver location obtained:', location);
          
          // Send initial location update if online
          if (user && user.role === 'driver' && isOnline) {
            import('../../services/socket').then(({ default: socketService }) => {
              socketService.updateDriverLocation(location.lat, location.lng);
            });
          }
        },
        (error) => {
          console.error('Error getting driver location:', error);
          alert('Please enable location permission to receive ride requests');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000 // Allow cached location up to 30 seconds old
        }
      );

      // Update location every 30 seconds when online
      locationInterval = setInterval(() => {
        if (navigator.geolocation && isOnline) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const location = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
              };
              setUserLocation(location);
              
              // Send location update via socket
              if (user && user.role === 'driver') {
                import('../../services/socket').then(({ default: socketService }) => {
                  socketService.updateDriverLocation(location.lat, location.lng);
                  console.log('Periodic driver location update:', location);
                });
              }
            },
            (error) => {
              console.error('Error updating driver location:', error);
            },
            {
              enableHighAccuracy: true,
              timeout: 10000, // Increase timeout
              maximumAge: 30000 // Allow cached location up to 30 seconds old
            }
          );
        }
      }, 30000); // Every 30 seconds
    }
    
    // Cleanup function
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('rideCompleted', handleRideCompleted);
      window.removeEventListener('refreshDriverStats', handleStatsRefresh);
      if (locationInterval) {
        clearInterval(locationInterval);
      }
    };
  }, [isOnline, user]);

  const toggleOnlineStatus = async () => {
    const newStatus = !isOnline;
    
    // If going online, ensure we have current location with the status update
    let locationToSend = userLocation;
    
    if (newStatus) {
      // Always try to get fresh location when going online
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000, // Increase timeout
            maximumAge: 30000 // Allow cached location up to 30 seconds old
          });
        });
        locationToSend = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserLocation(locationToSend);
      } catch (error) {
        console.error('Error getting location for online status:', error);
        if (!userLocation) {
          alert('Please enable location permission to go online');
          return;
        }
        // Fallback to existing location if available
        locationToSend = userLocation;
      }
    }
    
    // Update status via API - send location when going online
    const result = await updateDriverStatus(newStatus, locationToSend);
    
    if (result.success) {
      setIsOnline(newStatus);
      localStorage.setItem('driverIsOnline', JSON.stringify(newStatus));
      
      // Also send location via WebSocket if going online
      if (newStatus && locationToSend && user && user.role === 'driver') {
        import('../../services/socket').then(({ default: socketService }) => {
          socketService.updateDriverLocation(locationToSend.lat, locationToSend.lng);
          console.log('Location sent via socket:', locationToSend);
        });
      }
    } else {
      alert('Failed to update status. Please try again.');
    }
  };

  return (
    <div className="app">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* ===== HEADER ===== */}
      <Header 
        title="SwiftGo Driver" 
        rightActions={
          <button 
            className="logout-button"
            onClick={() => {
              if (window.confirm('Are you sure you want to log out?')) {
                logout();
                navigate('/');
              }
            }}
            title="Logout"
          >
            <LogoutIcon size={20} />
          </button>
        } 
      />

      <div className="app-content">
        <div className="container">
          {/* ===== ONLINE STATUS ===== */}
          <div className="card online-status">
            <div className="status-header">
              <h4>Your Status</h4>
              <div className="status-toggle">
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={isOnline}
                    onChange={toggleOnlineStatus}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            <div className="status-info">
              <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
                {isOnline ? 'Online' : 'Offline'}
              </div>
              <p className="status-description">
                {isOnline ? "You're available for rides" : "You're currently offline"}
              </p>
            </div>
          </div>

          {/* ===== EARNINGS CHART ===== */}
          <div className="card earnings">
            <div className="earnings-header">
              <h4>Weekly Earnings</h4>
              <span className="earnings-total">
                {loadingStats ? '...' : `₹${driverStats?.stats?.totalEarnings?.toFixed(2) || '0.00'}`}
              </span>
            </div>
            {loadingStats ? (
              <p>Loading earnings...</p>
            ) : (
              <EarningsBarChart weeklyEarnings={driverStats?.stats?.weeklyEarnings || []} />
            )}
          </div>

          {/* ===== TODAY'S STATS ===== */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon-bg trips"><DashboardIcon size={20} /></div>
              <div className="stat-content">
                <span className="stat-value">
                  {loadingStats ? '...' : (driverStats?.stats?.todayTrips || 0)}
                </span>
                <span className="stat-label">Trips Today</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-bg time"><EarningsIcon size={20} /></div>
              <div className="stat-content">
                <span className="stat-value">
                  {loadingStats ? '...' : `${Math.floor((driverStats?.stats?.todayOnlineTime || 0) / 60)}h ${(driverStats?.stats?.todayOnlineTime || 0) % 60}m`}
                </span>
                <span className="stat-label">Online Today</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-bg rating"><StarIcon size={20} fill="currentColor" /></div>
              <div className="stat-content">
                <span className="stat-value">
                  {loadingStats ? '...' : (driverStats?.stats?.rating?.toFixed(1) || '5.0')}
                </span>
                <span className="stat-label">Rating</span>
              </div>
            </div>
          </div>

          {/* ===== QUICK ACTIONS ===== */}
          <div className="quick-actions">
            <button
              className={`action-btn ${!isOnline ? 'disabled' : ''}`}
              onClick={() => isOnline && navigate("/driver-requests")}
              style={{ opacity: isOnline ? 1 : 0.5, cursor: isOnline ? 'pointer' : 'not-allowed' }}
            >
              <span className="action-icon-wrapper"><RequestsIcon size={24} /></span>
              <span className="action-text">Requests</span>
            </button>

            <button className="action-btn">
              <span className="action-icon-wrapper"><EarningsIcon size={24} /></span>
              <span className="action-text">Earnings</span>
            </button>

            <button className="action-btn">
              <span className="action-icon-wrapper"><NavigationIcon size={24} /></span>
              <span className="action-text">Navigate</span>
            </button>
          </div>

          {/* ===== RECENT TRIPS ===== */}
          <div className="card recent-trips">
            <h4>Recent Trips</h4>
            <div className="trip-history">
              {loadingStats ? (
                <p>Loading recent trips...</p>
              ) : driverStats?.recentRides && driverStats.recentRides.length > 0 ? (
                driverStats.recentRides.map((ride) => (
                  <div key={ride._id} className="trip-item">
                    <div className="trip-route">
                      <div className="trip-dot pickup"></div>
                      <div className="trip-details">
                        <div className="trip-address">
                          {ride.pickup?.address || 'Pickup'} → {ride.destination?.address || 'Destination'}
                        </div>
                        <div className="trip-time">
                          {new Date(ride.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="trip-price">₹{ride.fare?.toFixed(2) || '0.00'}</div>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px' }}>
                  No recent trips yet. Complete rides to see your history here.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
