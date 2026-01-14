import "../../styles/global.css";
import "../../styles/ride-options.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import RideOptionCard from "../../components/RideOptionCard";
import Header from "../../components/Header";
import { useRide } from "../../contexts/RideContext";
import { SearchIcon } from "../../components/icons/RiderIcons";

export default function RideOptions() {
  const navigate = useNavigate();
  const location = useLocation();
  const { requestRide, loading } = useRide();

  // Get pickup and destination from navigation state
  const { pickup, destination } = location.state || {};

  const rideOptions = [
    {
      id: "lite",
      name: "Swift Lite",
      description: "Budget, short-distance commute",
      basePrice: 40,
      perKmRate: 8,
      time: "2 min",
      scooterType: "Ola S1 Air / Ather 450S",
      maxSpeed: "85 km/h",
      image: "🛵"
    },
    {
      id: "city",
      name: "Swift City",
      description: "Daily office commuters",
      basePrice: 55,
      perKmRate: 10,
      time: "3 min",
      scooterType: "Ather 450X / TVS iQube",
      maxSpeed: "90 km/h",
      image: "🛵"
    },
    {
      id: "plus",
      name: "Swift Plus",
      description: "Comfort-focused urban travel",
      basePrice: 70,
      perKmRate: 12,
      time: "4 min",
      scooterType: "Ola S1 Pro",
      maxSpeed: "115 km/h",
      image: "🛵"
    },
  ];

  const [selectedOption, setSelectedOption] = useState(null);
  const [error, setError] = useState('');
  const [destinationInput, setDestinationInput] = useState(destination || '');
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [pickupAddress, setPickupAddress] = useState('Current Location');
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Geocode destination when component mounts or destination changes
  useEffect(() => {
    const geocodeDestination = async () => {
      if (!destinationInput) return;
      
      setIsGeocoding(true);
      try {
        // Use Nominatim (OpenStreetMap) geocoding API - FREE, no API key needed
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(destinationInput)}&limit=1`
        );
        const data = await response.json();
        
        if (data && data.length > 0) {
          setDestinationCoords({
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon)
          });
        } else {
          setError('Could not find destination. Please try a different address.');
        }
      } catch (err) {
        console.error('Geocoding error:', err);
        setError('Error finding destination location');
      } finally {
        setIsGeocoding(false);
      }
    };

    geocodeDestination();
  }, [destinationInput]);

  // Reverse geocode pickup location to get address
  useEffect(() => {
    const reverseGeocode = async () => {
      if (!pickup || pickup.length !== 2) return;
      
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pickup[0]}&lon=${pickup[1]}`
        );
        const data = await response.json();
        
        if (data && data.display_name) {
          setPickupAddress(data.display_name);
        }
      } catch (err) {
        console.error('Reverse geocoding error:', err);
      }
    };

    reverseGeocode();
  }, [pickup]);

  const handleRequestRide = async () => {
    if (!selectedOption) {
      setError('Please select a ride option');
      return;
    }

    if (!pickup || !destinationInput) {
      setError('Pickup and destination required');
      return;
    }

    if (!destinationCoords) {
      setError('Please wait while we locate your destination...');
      return;
    }

    setError('');

    // Request ride via API with proper coordinates
    const result = await requestRide({
      pickup: {
        lat: pickup[0],
        lng: pickup[1],
        address: pickupAddress
      },
      destination: {
        lat: destinationCoords.lat,
        lng: destinationCoords.lng,
        address: destinationInput
      },
      rideType: selectedOption
    });

    if (result.success) {
      navigate("/searching", { state: { rideId: result.ride._id } });
    } else {
      // Handle conflict: user already has an active ride
      if (result.isConflict && result.existingRideId) {
        setError(`${result.error}. Redirecting to your active ride...`);
        setTimeout(() => {
          navigate("/searching", { state: { rideId: result.existingRideId } });
        }, 2000);
      } else {
        setError(result.error || 'Failed to request ride');
      }
    }
  };

  return (
    <div className="app">
      <Header title="Choose a Ride" />

      <div className="container">
        {error && (
          <div style={{ 
            padding: '12px 16px', 
            marginBottom: '16px', 
            borderRadius: '8px',
            backgroundColor: error.includes('Redirecting') ? '#FFF3CD' : '#F8D7DA',
            color: error.includes('Redirecting') ? '#856404' : '#721C24',
            border: `1px solid ${error.includes('Redirecting') ? '#FFEAA7' : '#F5C6CB'}`,
            fontSize: '0.9rem'
          }}>
            {error}
          </div>
        )}
        
        {/* Trip Details Section */}
        <div className="trip-details-card">
          <div className="trip-route">
            <div className="route-point">
              <div className="route-dot pickup-dot"></div>
              <div className="route-info">
                <div className="route-label">Pickup</div>
                <div className="route-address">{pickupAddress}</div>
              </div>
            </div>
            
            <div className="route-line"></div>
            
            <div className="route-point">
              <div className="route-dot destination-dot"></div>
              <div className="route-info">
                <div className="route-label">Destination</div>
                <div className="destination-input-wrapper">
                  <SearchIcon size={16} />
                  <input
                    type="text"
                    className="destination-input"
                    placeholder="Enter destination"
                    value={destinationInput}
                    onChange={(e) => setDestinationInput(e.target.value)}
                  />
                  {isGeocoding && <span className="geocoding-spinner">🔄</span>}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="ride-options-list">
          {rideOptions.map((option) => (
            <div key={option.id} onClick={() => setSelectedOption(option.id)}>
              <RideOptionCard 
                name={option.name} 
                price={`₹${option.basePrice}`} 
                eta={option.time}
                selected={selectedOption === option.id}
              />
            </div>
          ))}
        </div>

        <button 
          className="btn-primary mt-4" 
          onClick={handleRequestRide}
          disabled={loading || !selectedOption || isGeocoding || !destinationCoords}
        >
          {loading ? 'Requesting...' : isGeocoding ? 'Locating destination...' : 'Confirm & Request Ride'}
        </button>
      </div>
    </div>
  );
}
