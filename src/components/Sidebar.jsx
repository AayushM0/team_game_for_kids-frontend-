import { useNavigate, useLocation } from "react-router-dom";
import "../styles/sidebar.css";
import { HomeIcon, WorkIcon, StarIcon } from "./icons/RiderIcons";
import ProfileIcon from "./icons/ProfileIcon";

export default function Sidebar({ isOpen, onClose }) {
    const navigate = useNavigate();
    const location = useLocation();

    // Determine if we are in the driver section
    const isDriver = location.pathname.includes('driver');
    const homePath = isDriver ? "/driver-home" : "/rider-home";

    const handleNavigation = (path) => {
        navigate(path);
        onClose();
    };

    return (
        <>
            {/* Overlay */}
            <div
                className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
                onClick={onClose}
            />

            {/* Sidebar */}
            <div className={`sidebar-container ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="user-profile-summary">
                        <div className="sidebar-avatar">
                            <ProfileIcon size={40} />
                        </div>
                        <div className="user-info">
                            <h4>John Doe</h4>
                            <div className="user-rating">
                                <StarIcon size={14} fill="currentColor" />
                                <span>4.8</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="sidebar-menu">
                    <button className="menu-item" onClick={() => handleNavigation(homePath)}>
                        <HomeIcon size={24} />
                        <span>Home</span>
                    </button>

                    <button className="menu-item" onClick={() => handleNavigation("/history")}>
                        <WorkIcon size={24} />
                        <span>History</span>
                    </button>

                    <div className="menu-divider"></div>

                    <button className="menu-item" onClick={() => handleNavigation("/account")}>
                        <ProfileIcon size={24} />
                        <span>Account</span>
                    </button>

                    <button className="menu-item" onClick={() => handleNavigation("/help")}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M9.09 9C9.3251 8.33167 9.78915 7.76811 10.4 7.40913C11.0108 7.05016 11.7289 6.91894 12.4272 7.03871C13.1255 7.15849 13.7588 7.52152 14.2151 8.06353C14.6713 8.60553 14.9197 9.29152 14.92 10C14.92 12 11.92 13 11.92 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M12 17H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>Help</span>
                    </button>
                </div>

                <div className="sidebar-footer">
                    <button className="logout-btn" onClick={() => handleNavigation("/")}>
                        Sign Out
                    </button>
                </div>
            </div>
        </>
    );
}
