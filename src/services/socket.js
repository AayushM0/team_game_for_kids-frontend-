import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.driverSocket = null;
    this.riderSocket = null;
  }

  // ==================== Driver Socket ====================
  connectDriver(token) {
    if (this.driverSocket?.connected) {
      return this.driverSocket;
    }

    this.driverSocket = io(`${SOCKET_URL}/driver`, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.driverSocket.on('connect', () => {
      console.log('Driver socket connected:', this.driverSocket.id);
    });

    this.driverSocket.on('disconnect', () => {
      console.log('Driver socket disconnected');
    });

    this.driverSocket.on('connect_error', (error) => {
      console.error('Driver socket connection error:', error);
    });

    return this.driverSocket;
  }

  // Driver: Update location
  updateDriverLocation(lat, lng) {
    if (this.driverSocket?.connected) {
      this.driverSocket.emit('update_location', { lat, lng });
    }
  }

  // Driver: Listen for ride requests
  onRideRequest(callback) {
    if (this.driverSocket) {
      this.driverSocket.on('ride_request', callback);
    }
  }

  // Driver: Listen for ride cancelled by rider
  onRideCancelled(callback) {
    if (this.driverSocket) {
      this.driverSocket.on('ride_cancelled', callback);
    }
  }

  // Driver: Remove listeners
  offRideRequest() {
    if (this.driverSocket) {
      this.driverSocket.off('ride_request');
    }
  }

  offRideCancelled() {
    if (this.driverSocket) {
      this.driverSocket.off('ride_cancelled');
    }
  }

  // Driver: Listen for stats updates
  onDriverStatsUpdated(callback) {
    if (this.driverSocket) {
      this.driverSocket.on('driver_stats_updated', callback);
    }
  }

  offDriverStatsUpdated() {
    if (this.driverSocket) {
      this.driverSocket.off('driver_stats_updated');
    }
  }

  disconnectDriver() {
    if (this.driverSocket) {
      this.driverSocket.disconnect();
      this.driverSocket = null;
    }
  }

  // ==================== Rider Socket ====================
  connectRider(token) {
    if (this.riderSocket?.connected) {
      return this.riderSocket;
    }

    this.riderSocket = io(`${SOCKET_URL}/rider`, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.riderSocket.on('connect', () => {
      console.log('Rider socket connected:', this.riderSocket.id);
    });

    this.riderSocket.on('disconnect', () => {
      console.log('Rider socket disconnected');
    });

    this.riderSocket.on('connect_error', (error) => {
      console.error('Rider socket connection error:', error);
    });

    return this.riderSocket;
  }

  // Rider: Listen for driver matched (accepted)
  onRideMatched(callback) {
    if (this.riderSocket) {
      this.riderSocket.on('ride_matched', callback);
    }
  }

  // Rider: Listen for trip updates (started, completed, etc.)
  onTripUpdate(callback) {
    if (this.riderSocket) {
      this.riderSocket.on('trip_update', callback);
    }
  }

  // Rider: Listen for driver location updates
  onDriverLocationUpdate(callback) {
    if (this.riderSocket) {
      this.riderSocket.on('driver_location_update', callback);
    }
  }

  // Rider: Remove listeners
  offRideMatched() {
    if (this.riderSocket) {
      this.riderSocket.off('ride_matched');
    }
  }

  offTripUpdate() {
    if (this.riderSocket) {
      this.riderSocket.off('trip_update');
    }
  }

  offDriverLocationUpdate() {
    if (this.riderSocket) {
      this.riderSocket.off('driver_location_update');
    }
  }

  disconnectRider() {
    if (this.riderSocket) {
      this.riderSocket.disconnect();
      this.riderSocket = null;
    }
  }

  // ==================== Disconnect All ====================
  disconnectAll() {
    this.disconnectDriver();
    this.disconnectRider();
  }
}

// Export singleton instance
const socketService = new SocketService();
export default socketService;
