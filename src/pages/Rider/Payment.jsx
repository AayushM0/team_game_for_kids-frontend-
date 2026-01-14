import "../../styles/global.css";
import "../../styles/payment.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useRide } from "../../contexts/RideContext";

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { getPaymentInfo, payRide } = useRide();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState("card");
  const [payment, setPayment] = useState(null);
  const [ride, setRide] = useState(null);

  const { rideId } = location.state || {};

  useEffect(() => {
    if (rideId) {
      getPaymentInfo(rideId).then(result => {
        if (result.success) {
          setPayment(result.payment);
          // Check if already paid
          if (result.payment.paidStatus === 'paid') {
            setIsSuccess(true);
          }
        }
      });
    }
  }, [rideId]);

  const handlePayment = async () => {
    if (!rideId) return;

    setIsProcessing(true);

    const result = await payRide(rideId, selectedMethod);

    setIsProcessing(false);

    if (result.success) {
      setIsSuccess(true);

      // Navigate after success animation
      setTimeout(() => {
        navigate("/history");
      }, 2000);
    } else {
      alert('Payment failed. Please try again.');
    }
  };

  if (isSuccess) {
    return (
      <div className="app">
        <div className="payment-success-container">
          <div className="success-animation">
            <div className="checkmark-circle">
              <div className="checkmark draw"></div>
            </div>
          </div>
          <h3>Payment Successful!</h3>
          <p>Your trip has been completed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* ===== HEADER ===== */}
      <div className="header">
        <span className="header-icon" onClick={() => window.history.back()}>←</span>
        <h3>Payment</h3>
        <span className="header-icon">•••</span>
      </div>

      <div className="container">
        {payment ? (
          <>
            {/* ===== TRIP SUMMARY ===== */}
            <div className="card trip-summary">
              <h4>Trip Summary</h4>

              <div className="trip-details">
                <div className="detail-item">
                  <span className="detail-label">From</span>
                  <span className="detail-value">{ride?.pickup?.address || 'Pickup'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">To</span>
                  <span className="detail-value">{ride?.destination?.address || 'Destination'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Distance</span>
                  <span className="detail-value">
                    {ride?.distance ? `${(ride.distance / 1000).toFixed(1)} km` : 'N/A'}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Duration</span>
                  <span className="detail-value">
                    {ride?.duration ? `${Math.round(ride.duration / 60)} min` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* ===== FARE BREAKDOWN ===== */}
            <div className="card fare-breakdown">
              <h4>Fare Breakdown</h4>

              <div className="fare-items">
                <div className="fare-item">
                  <span className="fare-label">Ride Fare</span>
                  <span className="fare-value">₹{payment.amount?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="fare-item">
                  <span className="fare-label">Payment Status</span>
                  <span className="fare-value" style={{ 
                    color: payment.paidStatus === 'paid' ? '#28a745' : '#dc3545',
                    fontWeight: 'bold'
                  }}>
                    {payment.paidStatus === 'paid' ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
                <div className="fare-item">
                  <span className="fare-label">Payment Method</span>
                  <span className="fare-value">{payment.paymentMethod || 'Cash'}</span>
                </div>
              </div>

              <div className="total-amount">
                <span className="total-label">Total Amount</span>
                <span className="total-value">₹{payment.amount?.toFixed(2) || '0.00'}</span>
              </div>
            </div>
          </>
        ) : (
          <p>Loading payment details...</p>
        )}

        {/* ===== PAYMENT METHOD ===== */}
        <div className="card payment-method">
          <h4>Payment Method</h4>

          <div className="payment-options">
            <div
              className={`payment-option ${selectedMethod === 'card' ? 'active' : ''}`}
              onClick={() => setSelectedMethod('card')}
            >
              <div className="payment-icon">💳</div>
              <div className="payment-details">
                <div className="payment-name">Credit Card</div>
                <div className="payment-info">•••• 4237</div>
              </div>
              {selectedMethod === 'card' && <div className="payment-check">✓</div>}
            </div>

            <div
              className={`payment-option ${selectedMethod === 'wallet' ? 'active' : ''}`}
              onClick={() => setSelectedMethod('wallet')}
            >
              <div className="payment-icon">💰</div>
              <div className="payment-details">
                <div className="payment-name">Wallet</div>
                <div className="payment-info">₹456.00 available</div>
              </div>
              {selectedMethod === 'wallet' && <div className="payment-check">✓</div>}
            </div>
          </div>
        </div>

        {/* ===== PAY BUTTON ===== */}
        {payment && payment.paidStatus !== 'paid' && (
          <button
            className={`btn-success ${isProcessing ? 'processing' : ''}`}
            onClick={handlePayment}
            disabled={isProcessing}
            style={{ width: '100%', padding: '15px', marginTop: '20px' }}
          >
            {isProcessing ? (
              <span>Processing...</span>
            ) : (
              `Pay ₹${payment.amount?.toFixed(2) || '0.00'}`
            )}
          </button>
        )}
        {payment && payment.paidStatus === 'paid' && (
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '8px', marginTop: '20px' }}>
            <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>✓ Payment Completed</p>
          </div>
        )}
      </div>
    </div>
  );
}
