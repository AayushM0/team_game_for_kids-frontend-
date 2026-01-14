import "../../styles/global.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useRide } from "../../contexts/RideContext";
import SimplePaymentModal from "../../components/SimplePaymentModal";

export default function RideCompleted() {
  const navigate = useNavigate();
  const location = useLocation();
  const { getRideDetails } = useRide();
  
  const [ride, setRide] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({
    driverPhone: '',
    amount: 0
  });

  const { rideId, driverPhone, fare } = location.state || {};

  useEffect(() => {
    // Check if we have payment data from the navigation state
    if (driverPhone && fare !== undefined) {
      setPaymentData({
        driverPhone,
        amount: fare
      });
      setShowPaymentModal(true);
    } else if (rideId) {
      // Otherwise fetch ride details
      getRideDetails(rideId).then(result => {
        if (result.success) {
          setRide(result.ride);
        }
      });
    }
  }, [rideId, driverPhone, fare, getRideDetails]);

  const handleConfirmPayment = async (rating) => {
    if (rating > 0) {
      // Submit rating to backend
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/rider/rate-driver/${rideId}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ rating }),
        });
        
        if (!response.ok) {
          console.error('Failed to submit rating:', await response.text());
        }
      } catch (error) {
        console.error('Error submitting rating:', error);
      }
    }
    
    setShowPaymentModal(false);
    navigate('/rider-home');
  };

  const handleCloseModal = () => {
    setShowPaymentModal(false);
    navigate('/rider-home');
  };

  return (
    <div className="app">
      {/* ===== HEADER ===== */}
      <div className="header">
        <span className="header-icon"></span>
        <h3>Ride Completed</h3>
        <span className="header-icon"></span>
      </div>

      <div className="container" style={{ paddingTop: '20px' }}>
        {/* ===== SUCCESS ICON ===== */}
        <div style={{ 
          textAlign: 'center', 
          marginBottom: '30px',
          animation: 'fadeIn 0.5s ease-in'
        }}>
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            backgroundColor: '#10B981',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3rem',
            margin: '0 auto 20px',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
          }}>
            ✓
          </div>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '1.5rem', color: 'var(--dark)' }}>
            Trip Completed!
          </h2>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            Hope you had a great ride
          </p>
        </div>

        {ride && (
          <>
            {/* ===== DRIVER INFO ===== */}
            <div className="card" style={{ marginBottom: '20px' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                marginBottom: '16px',
                paddingBottom: '16px',
                borderBottom: '1px solid var(--gray-200)'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                  fontWeight: '600',
                  marginRight: '16px'
                }}>
                  {ride.driverId?.name?.charAt(0).toUpperCase() || 'D'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '4px' }}>
                    {ride.driverId?.name || 'Driver'}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                    {ride.driverDetails?.vehicle?.model || 'Electric Scooter'} • {ride.driverDetails?.vehicle?.plate || 'N/A'}
                  </div>
                </div>
              </div>

              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(2, 1fr)', 
                gap: '12px' 
              }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>
                    Fare
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--primary)' }}>
                    ₹{ride.fare?.toFixed(2) || '0.00'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '4px' }}>
                    Distance
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                    {ride.distance ? `${(ride.distance / 1000).toFixed(1)} km` : 'N/A'}
                  </div>
                </div>
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={() => navigate('/rider-home')}
              style={{ width: '100%', padding: '15px' }}
            >
              Go to Home
            </button>
          </>
        )}

        {!ride && !showPaymentModal && (
          <p style={{ textAlign: 'center', padding: '20px' }}>Loading ride details...</p>
        )}
      </div>
      
      {/* Payment Modal */}
      <SimplePaymentModal
        isOpen={showPaymentModal}
        onClose={handleCloseModal}
        driverPhone={paymentData.driverPhone}
        amount={paymentData.amount}
        onConfirm={handleConfirmPayment}
      />
    </div>
  );
}