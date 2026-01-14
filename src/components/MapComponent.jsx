import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';

/**
 * MapComponent using Leaflet + OpenStreetMap
 * 100% FREE - No API key required, no credit card needed
 * 
 * Uses:
 * - Leaflet.js for map rendering (open source)
 * - OpenStreetMap tiles (free, community-maintained)
 * - No Google Maps, no Mapbox, no paid services
 * 
 * Features:
 * - Map rendering with OSM tiles
 * - User location marker
 * - Driver markers with real-time updates via WebSocket
 * - Click handlers for driver selection
 * - Popups for markers
 */

// Fix default marker icon issue in React-Leaflet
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

// Custom icon for drivers (green circle with car icon)
const driverIcon = L.divIcon({
  className: 'driver-marker',
  html: '<div style="width: 40px; height: 40px; border-radius: 50%; background-color: #1EC88E; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 20px;">🚗</div>',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

// Component to track driver marker updates for real-time location
const DriverMarkers = ({ drivers, onDriverSelect }) => {
  const map = useMap();
  const markersRef = useRef({});

  useEffect(() => {
    // Update driver markers on position change (real-time via WebSocket)
    drivers.forEach(driver => {
      const [lat, lng] = driver.position;
      
      // If marker exists, update position smoothly
      if (markersRef.current[driver.id]) {
        markersRef.current[driver.id].setLatLng([lat, lng]);
      }
    });
  }, [drivers]);

  return (
    <>
      {drivers.map((driver) => (
        <Marker
          key={driver.id}
          position={driver.position} // [lat, lng]
          icon={driverIcon}
          ref={(ref) => {
            if (ref) markersRef.current[driver.id] = ref;
          }}
          eventHandlers={{
            click: () => onDriverSelect(driver),
          }}
        >
          <Popup>
            <div className="driver-popup">
              <div className="driver-info">
                <div className="driver-name">{driver.name}</div>
                <div className="driver-rating">
                  <span className="rating-stars">
                    {'★'.repeat(Math.floor(driver.rating))}
                    {'☆'.repeat(5 - Math.floor(driver.rating))}
                  </span>
                  <span className="rating-value">{driver.rating}</span>
                </div>
              </div>
              <div className="driver-details">
                <div className="driver-distance">{driver.distance} away</div>
                <div className="driver-eta">ETA: {driver.eta} min</div>
              </div>
              <div className="driver-vehicle">{driver.vehicle}</div>
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  );
};

const MapComponent = ({
  center = [51.505, -0.09], // [lat, lng] - Note: Leaflet uses [lat, lng] order
  zoom = 13,
  drivers = [],
  userLocation = null,
  onDriverSelect = () => {},
}) => {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: '100%', width: '100%', zIndex: 1 }}
      zoomControl={true}
      className="map-container"
    >
      {/* OpenStreetMap tiles - 100% FREE, no API key required */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />

      {/* User location marker */}
      {userLocation && (
        <Marker position={userLocation} icon={userIcon}>
          <Popup>
            <div className="user-location-popup">
              <div className="popup-title">Your Location</div>
              <div className="popup-info">You are here</div>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Driver markers with real-time updates */}
      <DriverMarkers drivers={drivers} onDriverSelect={onDriverSelect} />
    </MapContainer>
  );
};

export default MapComponent;