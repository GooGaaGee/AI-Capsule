import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    Sparkles,
    LayoutDashboard,
    Home,
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    const { user, logout } = useAuth();

    async function handleLogout() {
        try {
            await logout();
            navigate("/");
        } catch (error) {
            console.error("Logout failed:", error);
            alert("Unable to log out. Please try again.");
        }
    }

    return (
        <aside className="sidebar">
            <Link to="/" className="brand">
                <Sparkles size={24} />
                AI Capsule
            </Link>

            <div className="sidebar-section">
                <p className="sidebar-label">MENU</p>

                <Link
                    to="/dashboard"
                    className={`sidebar-link ${
                        location.pathname === "/dashboard" ? "active" : ""
                    }`}
                >
                    <LayoutDashboard size={19} />
                    Dashboard
                </Link>

                <Link to="/" className="sidebar-link">
                    <Home size={19} />
                    Home
                </Link>
            </div>

            <div className="sidebar-bottom">
                <div className="sidebar-user">
                    {user?.avatarUrl ? (
                        <img
                            src={user.avatarUrl}
                            alt="Profile"
                            className="sidebar-avatar"
                        />
                    ) : (
                        <div className="sidebar-avatar-placeholder">
                            {user?.username?.charAt(0).toUpperCase() || "U"}
                        </div>
                    )}

                    <div className="sidebar-user-info">
                        <span className="sidebar-username">
                            {user?.username || "User"}
                        </span>
                        <span className="sidebar-user-label">
                            GitHub Account
                        </span>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                        title="Log out"
                        aria-label="Log out"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;