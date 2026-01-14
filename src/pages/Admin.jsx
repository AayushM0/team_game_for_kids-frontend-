import { useState, useEffect } from "react";
import { adminAPI } from "../services/api";
import "../styles/global.css";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, ridesRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
        adminAPI.getRides()
      ]);

      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users || []);
      setRides(ridesRes.data.rides || []);
    } catch (error) {
      console.error('Failed to load admin data:', error);
      alert('Failed to load admin data. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1>SwiftGo Admin Dashboard</h1>
        <p style={{ color: '#666' }}>System overview and monitoring</p>
      </div>

      {/* Tab Navigation */}
      <div style={{ 
        display: 'flex', 
        gap: '10px', 
        marginBottom: '20px',
        borderBottom: '2px solid #e0e0e0'
      }}>
        <button
          onClick={() => setActiveTab('dashboard')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'dashboard' ? '#4A90E2' : 'transparent',
            color: activeTab === 'dashboard' ? 'white' : '#666',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0',
            fontWeight: activeTab === 'dashboard' ? 'bold' : 'normal'
          }}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'users' ? '#4A90E2' : 'transparent',
            color: activeTab === 'users' ? 'white' : '#666',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0',
            fontWeight: activeTab === 'users' ? 'bold' : 'normal'
          }}
        >
          Users
        </button>
        <button
          onClick={() => setActiveTab('rides')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'rides' ? '#4A90E2' : 'transparent',
            color: activeTab === 'rides' ? 'white' : '#666',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0',
            fontWeight: activeTab === 'rides' ? 'bold' : 'normal'
          }}
        >
          Rides
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && stats && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>System Statistics</h2>
          
          {/* User Stats */}
          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '15px', color: '#333' }}>Users</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
              <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6' }}>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Total Users</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#333' }}>{stats.users.total}</div>
              </div>
              <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6' }}>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Riders</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4A90E2' }}>{stats.users.riders}</div>
              </div>
              <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6' }}>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Drivers</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1EC88E' }}>{stats.users.drivers}</div>
              </div>
              <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6' }}>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Online Drivers</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#28a745' }}>{stats.users.onlineDrivers}</div>
              </div>
            </div>
          </div>

          {/* Ride Stats */}
          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '15px', color: '#333' }}>Rides</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
              <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6' }}>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Total Rides</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#333' }}>{stats.rides.total}</div>
              </div>
              <div style={{ padding: '20px', background: '#fff3cd', borderRadius: '8px', border: '1px solid #ffc107' }}>
                <div style={{ fontSize: '14px', color: '#856404', marginBottom: '5px' }}>Pending</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#856404' }}>{stats.rides.pending}</div>
              </div>
              <div style={{ padding: '20px', background: '#d1ecf1', borderRadius: '8px', border: '1px solid #17a2b8' }}>
                <div style={{ fontSize: '14px', color: '#0c5460', marginBottom: '5px' }}>Active</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#0c5460' }}>{stats.rides.active}</div>
              </div>
              <div style={{ padding: '20px', background: '#d4edda', borderRadius: '8px', border: '1px solid #28a745' }}>
                <div style={{ fontSize: '14px', color: '#155724', marginBottom: '5px' }}>Completed</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#155724' }}>{stats.rides.completed}</div>
              </div>
              <div style={{ padding: '20px', background: '#f8d7da', borderRadius: '8px', border: '1px solid #dc3545' }}>
                <div style={{ fontSize: '14px', color: '#721c24', marginBottom: '5px' }}>Cancelled</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#721c24' }}>{stats.rides.cancelled}</div>
              </div>
            </div>
          </div>

          {/* Revenue Stats */}
          <div>
            <h3 style={{ marginBottom: '15px', color: '#333' }}>Revenue</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
              <div style={{ padding: '20px', background: '#d4edda', borderRadius: '8px', border: '1px solid #28a745' }}>
                <div style={{ fontSize: '14px', color: '#155724', marginBottom: '5px' }}>Total Revenue</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#155724' }}>
                  ₹{stats.revenue.total.toFixed(2)}
                </div>
              </div>
              <div style={{ padding: '20px', background: '#fff3cd', borderRadius: '8px', border: '1px solid #ffc107' }}>
                <div style={{ fontSize: '14px', color: '#856404', marginBottom: '5px' }}>Unpaid Payments</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#856404' }}>{stats.revenue.unpaidPayments}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Users ({users.length})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Phone</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Role</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Rating</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '12px' }}>{user.name}</td>
                    <td style={{ padding: '12px' }}>{user.phone}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        background: user.role === 'driver' ? '#d4edda' : '#d1ecf1',
                        color: user.role === 'driver' ? '#155724' : '#0c5460'
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{user.rating?.toFixed(1) || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Rides Tab */}
      {activeTab === 'rides' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Rides ({rides.length})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Rider</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Driver</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Fare</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Distance</th>
                </tr>
              </thead>
              <tbody>
                {rides.map((ride) => (
                  <tr key={ride._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '12px' }}>{new Date(ride.createdAt).toLocaleString()}</td>
                    <td style={{ padding: '12px' }}>{ride.riderId?.name || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{ride.driverId?.name || 'Unassigned'}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        background: 
                          ride.status === 'completed' ? '#d4edda' :
                          ride.status === 'cancelled' ? '#f8d7da' :
                          ride.status === 'ongoing' ? '#d1ecf1' :
                          '#fff3cd',
                        color:
                          ride.status === 'completed' ? '#155724' :
                          ride.status === 'cancelled' ? '#721c24' :
                          ride.status === 'ongoing' ? '#0c5460' :
                          '#856404'
                      }}>
                        {ride.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>₹{ride.fare?.toFixed(2) || '0.00'}</td>
                    <td style={{ padding: '12px' }}>
                      {ride.distance ? `${(ride.distance / 1000).toFixed(1)} km` : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <div style={{ marginTop: '30px', textAlign: 'center' }}>
        <button
          onClick={loadData}
          style={{
            padding: '12px 30px',
            background: '#4A90E2',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          Refresh Data
        </button>
      </div>
    </div>
  );
}
