import React, { createContext, useContext, useState, useEffect } from 'react';
import { riderAPI, driverAPI } from '../services/api';
import socketService from '../services/socket';
import { useAuth } from './AuthContext';

const RideContext = createContext(null);

export const useRide = () => {
  const context = useContext(RideContext);
  if (!context) {
    throw new Error('useRide must be used within a RideProvider');
  }
  return context;
};

export const RideProvider = ({ children }) => {
  const { user } = useAuth();
  
  // Ride state
  const [currentRide, setCurrentRide] = useState(null);
  const [rideHistory, setRideHistory] = useState([]);
  
  // Driver state
  const [nearbyDrivers, setNearbyDrivers] = useState([]);
  const [driverLocation, setDriverLocation] = useState(null);
  
  // Ride request state (for drivers)
  const [rideRequests, setRideRequests] = useState([]);
  
  // Loading states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ==================== Rider Functions ====================
  
  // Get nearby drivers
  const getNearbyDrivers = async (lat, lng, radius = 5000) => {
    try {
      setLoading(true);
      console.log('Fetching nearby drivers at:', lat, lng, 'radius:', radius);
      const response = await riderAPI.getNearbyDrivers(lat, lng, radius);
      console.log('Nearby drivers API response:', response.data);
      setNearbyDrivers(response.data.drivers || []);
      return { success: true, drivers: response.data.drivers };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to get nearby drivers';
      console.error('Get nearby drivers error:', err);
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Request a ride
  const requestRide = async (rideData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await riderAPI.requestRide(rideData);
      setCurrentRide(response.data.ride);
      return { success: true, ride: response.data.ride };
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Failed to request ride';
      const existingRideId = err.response?.data?.rideId;
      setError(errorMsg);
      
      // If there's a conflict (409), return the existing ride ID
      if (err.response?.status === 409 && existingRideId) {
        return { success: false, error: errorMsg, existingRideId, isConflict: true };
      }
      
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Get ride details
  const getRideDetails = async (rideId) => {
    try {
      setLoading(true);
      // Use appropriate endpoint based on user role
      const response = user.role === 'driver' 
        ? await driverAPI.getRide(rideId)
        : await riderAPI.getTrip(rideId);
      setCurrentRide(response.data.ride);
      return { success: true, ride: response.data.ride };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to get ride details';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Cancel ride
  const cancelRide = async (rideId) => {
    try {
      setLoading(true);
      await riderAPI.cancelRide(rideId);
      setCurrentRide(null);
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to cancel ride';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Get ride history
  const getRideHistory = async () => {
    try {
      setLoading(true);
      const response = await riderAPI.getHistory();
      setRideHistory(response.data.rides || []);
      return { success: true, rides: response.data.rides };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to get ride history';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };



  // ==================== Driver Functions ====================

  // Update driver status (online/offline)
  const updateDriverStatus = async (isOnline, location = null) => {
    try {
      const response = await driverAPI.updateStatus(isOnline, location);
      console.log('Driver status updated:', response.data);
      return { success: true, data: response.data };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to update status';
      console.error('Update driver status error:', err);
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // Get ride requests (for drivers)
  const getRideRequests = async () => {
    try {
      setLoading(true);
      const response = await driverAPI.getRequests();
      setRideRequests(response.data.requests || []);
      return { success: true, rides: response.data.requests };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to get ride requests';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Accept ride (driver)
  const acceptRide = async (rideId) => {
    try {
      setLoading(true);
      const response = await driverAPI.acceptRide(rideId);
      setCurrentRide(response.data.ride);
      
      // Show success notification to driver
      if (window.showToast) {
        window.showToast('Ride accepted successfully!', 'success');
      }
      
      return { success: true, ride: response.data.ride };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to accept ride';
      setError(errorMsg);
      
      // Show error notification to driver
      if (window.showToast) {
        window.showToast(errorMsg, 'error');
      }
      
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Start ride (driver)
  const startRide = async (rideId) => {
    try {
      const response = await driverAPI.startRide(rideId);
      setCurrentRide(response.data.ride);
      
      // Show notification to driver
      if (window.showToast) {
        window.showToast('Ride started successfully!', 'success');
      }
      
      return { success: true, ride: response.data.ride };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to start ride';
      setError(errorMsg);
      
      // Show error notification to driver
      if (window.showToast) {
        window.showToast(errorMsg, 'error');
      }
      
      return { success: false, error: errorMsg };
    }
  };

  // Complete ride (driver)
  const completeRide = async (rideId) => {
    try {
      const response = await driverAPI.completeRide(rideId);
      setCurrentRide(null);
      
      // Trigger a custom event to notify DriverHome to refresh stats
      window.dispatchEvent(new CustomEvent('rideCompleted', { 
        detail: { ride: response.data.ride } 
      }));
      
      // Show notification to driver
      if (window.showToast) {
        window.showToast('Ride completed successfully!', 'success');
      }
      
      return { success: true, ride: response.data.ride };
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to complete ride';
      setError(errorMsg);
      
      // Show error notification to driver
      if (window.showToast) {
        window.showToast(errorMsg, 'error');
      }
      
      return { success: false, error: errorMsg };
    }
  };

  // Update driver location
  const updateDriverLocation = async (lat, lng) => {
    try {
      // Emit via socket for real-time updates
      socketService.updateDriverLocation(lat, lng);
      console.log('Driver location sent via socket:', lat, lng);
      return { success: true };
    } catch (err) {
      console.error('Update driver location error:', err);
      return { success: false, error: 'Failed to update location' };
    }
  };

  // ==================== WebSocket Event Handlers ====================

  useEffect(() => {
    if (!user) return;

    if (user.role === 'rider') {
      // Rider socket events
      socketService.onRideMatched((data) => {
        console.log('Ride matched:', data);
        
        setCurrentRide((prev) => {
          // Merge the new data while preserving existing ride details
          const updatedRide = { 
            ...prev, 
            ...data, 
            status: 'accepted', 
            driverId: data.driver,
            driverDetails: {
              vehicle: data.driver?.vehicle,
              currentLocation: data.driver?.currentLocation
            }
          };
          console.log('Updated ride after match:', updatedRide);
          
          return updatedRide;
        });
        
        // Show notification to rider
        if (window.showToast) {
          window.showToast('Your ride has been accepted by a driver!', 'success');
        } else {
          // Fallback: dispatch a custom event that can be caught by the Toast component
          window.dispatchEvent(new CustomEvent('showToast', {
            detail: { id: Date.now() + Math.random(), message: 'Your ride has been accepted by a driver!', type: 'success', duration: 3000 }
          }));
        }
      });

      socketService.onTripUpdate((data) => {
        console.log('Trip update:', data);
        
        setCurrentRide((prev) => {
          const updatedRide = { ...prev, ...data };
          console.log('Updated ride after trip update:', updatedRide);
          
          return updatedRide;
        });
        
        // Show notification to rider based on trip status
        // This is moved outside the updater function to avoid React state update during render
        if (window.showToast && data.status) {
          if (data.status === 'accepted') {
            window.showToast('Driver has accepted your ride!', 'success');
          } else if (data.status === 'ongoing') {
            window.showToast('Driver has started your ride!', 'success');
          } else if (data.status === 'completed') {
            window.showToast('Your ride has been completed!', 'info');
            
            // Navigate to ride completed page when trip is completed
            // We'll trigger a custom event to notify the Trip component
            window.dispatchEvent(new CustomEvent('rideCompleted', { 
              detail: { 
                rideId: data.rideId,
                driverPhone: data.driverPhone || 'N/A',
                fare: data.fare || 0
              } 
            }));
          }
        } else if (data.status && !window.showToast) {
          // Fallback: dispatch a custom event that can be caught by the Toast component
          let message = '', type = 'info';
          if (data.status === 'accepted') {
            message = 'Driver has accepted your ride!';
            type = 'success';
          } else if (data.status === 'ongoing') {
            message = 'Driver has started your ride!';
            type = 'success';
          } else if (data.status === 'completed') {
            message = 'Your ride has been completed!';
            type = 'info';
          }
          
          window.dispatchEvent(new CustomEvent('showToast', {
            detail: { id: Date.now() + Math.random(), message, type, duration: 3000 }
          }));
        }
      });

      socketService.onDriverLocationUpdate((data) => {
        console.log('Driver location update:', data);
        setDriverLocation(data.location);
      });

      // Cleanup
      return () => {
        socketService.offRideMatched();
        socketService.offTripUpdate();
        socketService.offDriverLocationUpdate();
      };
    } else if (user.role === 'driver') {
      // Driver socket events
      socketService.onRideRequest((data) => {
        console.log('New ride request:', data);
        
        setRideRequests((prev) => [...prev, data]);
        
        // Show notification to driver
        if (window.showToast) {
          window.showToast('New ride request received!', 'info');
        } else {
          // Fallback: dispatch a custom event that can be caught by the Toast component
          window.dispatchEvent(new CustomEvent('showToast', {
            detail: { id: Date.now() + Math.random(), message: 'New ride request received!', type: 'info', duration: 3000 }
          }));
        }
      });

      socketService.onRideCancelled((data) => {
        console.log('Ride cancelled:', data);
        
        setRideRequests((prev) => prev.filter((r) => r._id !== data.rideId));
        if (currentRide?._id === data.rideId) {
          setCurrentRide(null);
        }
        
        // Show notification to driver
        if (window.showToast) {
          window.showToast('Ride has been cancelled by the rider.', 'warning');
        } else {
          // Fallback: dispatch a custom event that can be caught by the Toast component
          window.dispatchEvent(new CustomEvent('showToast', {
            detail: { id: Date.now() + Math.random(), message: 'Ride has been cancelled by the rider.', type: 'warning', duration: 3000 }
          }));
        }
      });

      // Driver stats update listener
      socketService.onDriverStatsUpdated((data) => {
        console.log('Driver stats updated:', data);
        
        // Refresh driver stats by triggering a custom event
        window.dispatchEvent(new CustomEvent('refreshDriverStats', { 
          detail: data 
        }));
      });

      // Cleanup
      return () => {
        socketService.offRideRequest();
        socketService.offRideCancelled();
        socketService.offDriverStatsUpdated();
      };
    }
  }, [user, currentRide]);

  const value = {
    // State
    currentRide,
    rideHistory,
    nearbyDrivers,
    driverLocation,
    rideRequests,
    loading,
    error,
    
    // Rider functions
    getNearbyDrivers,
    requestRide,
    getRideDetails,
    cancelRide,
    getRideHistory,
    
    // Driver functions
    updateDriverStatus,
    getRideRequests,
    acceptRide,
    startRide,
    completeRide,
    updateDriverLocation,
    
    // Utility
    clearError: () => setError(null),
    setCurrentRide,
  };

  return <RideContext.Provider value={value}>{children}</RideContext.Provider>;
};

export default RideContext;
