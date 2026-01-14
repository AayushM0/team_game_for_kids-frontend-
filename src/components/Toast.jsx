import { useState, useEffect, useCallback } from 'react';
import '../styles/toast.css';

// Create a queue to hold toast messages
let toastQueue = [];

// Function to add a toast to the queue
const addToQueue = (message, type = 'info', duration = 3000) => {
  const id = Date.now() + Math.random();
  const toast = { id, message, type, duration };
  
  toastQueue = [...toastQueue, toast];
  
  // Dispatch a custom event to notify the Toast component
  window.dispatchEvent(new CustomEvent('showToast', { detail: toast }));
};

const Toast = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // Create a global function to show toast
    window.showToast = addToQueue;

    // Listen for custom toast events
    const handleToastEvent = (event) => {
      const { id, message, type, duration } = event.detail;
      
      setToasts(prevToasts => {
        const newToasts = [...prevToasts, { id, message, type }];
        return newToasts;
      });

      // Auto-remove toast after duration
      setTimeout(() => {
        setToasts(prevToasts => prevToasts.filter(t => t.id !== id));
        toastQueue = toastQueue.filter(t => t.id !== id);
      }, duration);
    };

    window.addEventListener('showToast', handleToastEvent);

    return () => {
      window.removeEventListener('showToast', handleToastEvent);
      window.showToast = null; // Clean up global function
      toastQueue = [];
    };
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
    toastQueue = toastQueue.filter(toast => toast.id !== id);
  }, []);

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div 
          key={toast.id} 
          className={`toast toast-${toast.type}`}
          onClick={() => removeToast(toast.id)}
        >
          <div className="toast-message">{toast.message}</div>
          <button 
            className="toast-close" 
            onClick={(e) => {
              e.stopPropagation();
              removeToast(toast.id);
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default Toast;