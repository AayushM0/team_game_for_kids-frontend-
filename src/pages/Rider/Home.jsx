import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useRide } from "../../contexts/RideContext";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header";

/* Icons */
import { MenuIcon, SearchIcon, HomeIcon, WorkIcon, StarIcon, LogoutIcon } from "../../components/icons/RiderIcons";
import ProfileIcon from "../../components/icons/ProfileIcon";
import CarIcon from "../../components/icons/CarIcon";

/* Styles */
import "../../styles/global.css";
import "../../styles/header.css";
import "../../styles/home.css";

// Fix for default marker icon in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon for user location (blue circle)
const userIcon = L.divIcon({
  className: 'user-marker',
  html: '<div style="width: 30px; height: 30px; border-radius: 50%; background-color: #4A90E2; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

// Component to update map center when position changes
function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

// Component for Recent Locations
function RecentLocationsSection({ navigate, position }) {
  const { logout } = useAuth();
  const [recentLocations, setRecentLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentLocations = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/rider/recent-locations?limit=5`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setRecentLocations(data.locations || []);
        }
      } catch (error) {
        console.error('Error fetching recent locations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentLocations();
  }, []);

  const getIconForType = (type) => {
    switch (type) {
      case 'home':
        return <HomeIcon size={20} />;
      case 'work':
        return <WorkIcon size={20} />;
      default:
        return <StarIcon size={20} />;
    }
  };

  if (loading) {
    return <p>Loading recent locations...</p>;
  }

  if (recentLocations.length === 0) {
    return (
      <div className="recent-locations">
        <p style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px' }}>
          No recent locations yet. Your ride history will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="recent-locations">
      {recentLocations.map((location) => (
        <div 
          key={location._id} 
          className="location-item" 
          onClick={() => navigate("/ride-options", { 
            state: { 
              destination: location.address,
              destinationCoords: { lat: location.lat, lng: location.lng },
              pickup: position
            } 
          })}
        >
          <div className="location-icon-wrapper">{getIconForType(location.type)}</div>
          <div className="location-details">
            <div className="location-name">{location.name}</div>
            <div className="location-address">{location.address}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { getNearbyDrivers, nearbyDrivers } = useRide();
  const { user, logout } = useAuth();
  
  // Position in [lat, lng] format for Leaflet
  const [position, setPosition] = useState([51.505, -0.09]); // Default: London [lat, lng]
  const [hasLocation, setHasLocation] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingDrivers, setLoadingDrivers] = useState(false);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate("/ride-options", { state: { destination: searchQuery, pickup: position } });
    }
  };

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          // Leaflet uses [lat, lng] order
          const userPosition = [pos.coords.latitude, pos.coords.longitude];
          setPosition(userPosition);
          setHasLocation(true);

          // Fetch nearby drivers
          setLoadingDrivers(true);
          await getNearbyDrivers(pos.coords.latitude, pos.coords.longitude, 5000);
          setLoadingDrivers(false);
        },
        (err) => {
          console.error("Error getting location:", err);
        }
      );
    }
  }, []);

  return (
    <div className="home-layout">
      <Header 
        title="SwiftGo Rider" 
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
      <div className="map-container">
        {/* Floating Search Input */}
        <div className="floating-search-container">
          <div className="search-box-floating">
            <div className="search-icon-wrapper">
              <SearchIcon size={20} />
            </div>
            <input
              type="text"
              className="floating-input"
              placeholder="Where to?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
            />
            {searchQuery && (
              <button 
                className="search-action-icon"
                onClick={handleSearch}
                style={{ border: 'none', background: 'var(--primary)', color: 'white' }}
              >
                →
              </button>
            )}
          </div>
        </div>

        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom={false}
          zoomControl={true}
          style={{ height: "100%", width: "100%", zIndex: 0 }}
        >
          <ChangeView center={position} />
          
          {/* OpenStreetMap tiles - 100% FREE, no API key required */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          
          {/* User location marker */}
          <Marker position={position} icon={userIcon}>
            <Popup>You are here.</Popup>
          </Marker>
        </MapContainer>
      </div>

      <div className="content-container" style={{ padding: "0 20px" }}>
        {/* ===== NEARBY DRIVERS ===== */}
        <div className="card" style={{ marginTop: '20px' }}>
          <h4 className="section-title">Nearby Drivers</h4>
          {loadingDrivers ? (
            <p>Loading nearby drivers...</p>
          ) : nearbyDrivers.length > 0 ? (
            <div className="nearby-drivers">
              {nearbyDrivers.slice(0, 5).map((driver) => (
                <div key={driver._id} className="driver-preview">
                  <div className="driver-info">
                    <div className="driver-avatar">
                      {driver.name?.charAt(0).toUpperCase() || 'D'}
                    </div>
                    <div className="driver-details">
                      <div className="driver-name">{driver.name || 'Driver'}</div>
                      <div className="driver-rating">
                        <span className="rating-stars"><StarIcon size={14} fill="currentColor" /></span>
                        <span className="rating-value">{driver.rating?.toFixed(1) || '5.0'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="driver-distance">
                    {driver.distance ? `${(driver.distance / 1000).toFixed(1)} km` : 'Nearby'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No drivers nearby at the moment</p>
          )}
        </div>

        {/* ===== RECENT LOCATIONS ===== */}
        <div className="card">
          <h4 className="section-title">Recent Locations</h4>
          <RecentLocationsSection navigate={navigate} position={position} />
        </div>
      </div>
    </div>
  );
}
