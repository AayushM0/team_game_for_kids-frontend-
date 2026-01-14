import "../styles/header.css";
import BellIcon from "./icons/BellIcon";
import ProfileIcon from "./icons/ProfileIcon";

export default function Header({ title, rightActions }) {
  return (
    <div className="header">
      <div className="logo-container">
        <img 
          src="/company-logo.jpg" 
          alt="SwiftGo Logo" 
          className="company-logo"
        />
      </div>
      <h3>{title}</h3>
      <div className="header-right">
        {rightActions ? (
          <>{rightActions}</>
        ) : (
          <>
            <button className="header-icon notify" aria-label="Notifications">
              <BellIcon />
            </button>
            <button className="header-icon avatar" aria-label="Profile">
              <ProfileIcon />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
