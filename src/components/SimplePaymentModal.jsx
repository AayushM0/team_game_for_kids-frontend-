import React, { useState } from 'react';
import '../styles/payment-modal.css';

const SimplePaymentModal = ({ isOpen, onClose, driverPhone, amount, onConfirm }) => {
  const [rating, setRating] = useState(0);
  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm(rating); // Pass the rating to the parent component
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="simple-payment-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Payment Confirmation</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="payment-info">
            <div className="info-row">
              <span className="info-label">Driver Phone:</span>
              <span className="info-value">{driverPhone}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Amount to Pay:</span>
              <span className="info-value amount">₹{amount?.toFixed(2)}</span>
            </div>
          </div>
          
          <div className="rating-section" style={{ marginTop: '20px', padding: '10px 0' }}>
            <h4>Please rate your ride</h4>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '10px' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span 
                  key={star} 
                  style={{ fontSize: '2rem', cursor: 'pointer', color: rating >= star ? '#FFC107' : '#ddd' }}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleConfirm}>
            Confirm Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default SimplePaymentModal;