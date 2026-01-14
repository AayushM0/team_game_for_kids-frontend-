import ScooterIcon from "./icons/ScooterIcon";

export default function RideOptionCard({ name, price, eta = "5 min", imageAlt = "Scooter", selected = false, onClick }) {
  return (
    <div className={`ride-option-card ${selected ? 'selected' : ''}`} onClick={onClick}>
      <div className="ride-option-header">
        <div className="ride-icon"><ScooterIcon size={34} /></div>
        <div className="ride-info">
          <div className="ride-name">{name}</div>
          <div className="ride-description">Estimated arrival</div>
          <div className="ride-car-type">{eta}</div>
        </div>
        <div className="ride-price-time">
          <div className="ride-price">{price}</div>
          <div className="ride-time">{eta}</div>
        </div>
      </div>
      <div className="ride-features">
        <div className="feature-item">
          <span className="feature-icon">👤</span>
          <span className="feature-text">1-2 riders</span>
        </div>
        <div className="feature-item">
          <span className="feature-icon">🎒</span>
          <span className="feature-text">1 bag</span>
        </div>
      </div>
    </div>
  );
}
