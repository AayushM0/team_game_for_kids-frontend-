import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

/**
 * MapWithRoute Component
 * 100% FREE - No API key required, no credit card needed
 * 
 * Uses:
 * - Leaflet.js for map rendering (open source)
 * - OpenStreetMap tiles (free, community-maintained)
 * - OSRM for routing (free public API)
 * 
 * Features:
 * - Route drawing using Leaflet Polyline
 * - Pickup and destination markers
 * - Driver live location marker with real-time updates via WebSocket
 * - Smooth camera animations
 */

// Fix default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon for pickup location (green)
const pickupIcon = L.divIcon({
  className: 'pickup-marker',
  html: '<div style="width: 35px; height: 35px; border-radius: 50%; background-color: #1EC88E; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 16px;">P</div>',
  iconSize: [35, 35],
  iconAnchor: [17, 17],
});

// Custom icon for destination (red)
const destinationIcon = L.divIcon({
  className: 'destination-marker',
  html: '<div style="width: 35px; height: 35px; border-radius: 50%; background-color: #FF5A5F; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 16px;">D</div>',
  iconSize: [35, 35],
  iconAnchor: [17, 17],
});

// Custom icon for driver (green with car)
const driverIcon = L.divIcon({
  className: 'driver-marker',
  html: '<div style="width: 40px; height: 40px; border-radius: 50%; background-color: #1EC88E; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 20px;">🚗</div>',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

// Component to fit map bounds to show entire route
function FitBounds({ positions }) {
  const map = useMap();
  
  useEffect(() => {
    if (positions && positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [positions, map]);
  
  return null;
}

const MapWithRoute = ({
  pickupLocation = null,      // { lat, lng }
  destinationLocation = null, // { lat, lng }
  driverLocation = null,      // { lat, lng } - updates in real-time via WebSocket
  routeCoordinates = null,    // Array of [lat, lng] from OSRM backend
  onMapLoad = () => {}
}) => {
  // Parse route coordinates if they come as JSON string from backend
  const routePoints = routeCoordinates 
    ? (typeof routeCoordinates === 'string' ? JSON.parse(routeCoordinates) : routeCoordinates)
    : null;

  // Calculate center point for map
  const center = pickupLocation 
    ? [pickupLocation.lat, pickupLocation.lng]
    : [51.505, -0.09]; // Default to London

  // Collect all positions for bounds calculation
  const allPositions = [];
  if (pickupLocation) allPositions.push([pickupLocation.lat, pickupLocation.lng]);
  if (destinationLocation) allPositions.push([destinationLocation.lat, destinationLocation.lng]);
  if (routePoints) allPositions.push(...routePoints);

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: '100%', width: '100%' }}
      zoomControl={true}
    >
      {/* OpenStreetMap tiles - 100% FREE, no API key required */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />

      {/* Fit map to show entire route */}
      {allPositions.length > 0 && <FitBounds positions={allPositions} />}

      {/* Draw route polyline */}
      {routePoints && routePoints.length > 0 && (
        <Polyline
          positions={routePoints}
          color="#4A90E2"
          weight={5}
          opacity={0.75}
        />
      )}

      {/* Pickup location marker */}
      {pickupLocation && (
        <Marker position={[pickupLocation.lat, pickupLocation.lng]} icon={pickupIcon}>
          <Popup>
            <div>
              <strong>Pickup Location</strong>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Destination location marker */}
      {destinationLocation && (
        <Marker position={[destinationLocation.lat, destinationLocation.lng]} icon={destinationIcon}>
          <Popup>
            <div>
              <strong>Destination</strong>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Driver location marker (real-time updates via WebSocket) */}
      {driverLocation && (
        <Marker position={[driverLocation.lat, driverLocation.lng]} icon={driverIcon}>
          <Popup>
            <div>
              <strong>Driver Location</strong>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

export default MapWithRoute;
