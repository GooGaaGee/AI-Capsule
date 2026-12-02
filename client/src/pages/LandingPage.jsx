import { Link } from "react-router-dom";
import {
    Sparkles,
    BookOpen,
    ShieldCheck,
    ArrowRight,
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function LandingPage() {
    const { user, loading, logout } = useAuth();

    const handleLogin = () => {
        window.location.href = "http://localhost:5000/api/auth/github";
    };

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <div className="landing-page">
            <nav className="landing-nav">
                <Link to="/" className="brand">
                    <Sparkles size={24} />
                    AI Capsule
                </Link>

                <div className="nav-actions">
                    {loading ? (
                        <span>Loading...</span>
                    ) : user ? (
                        <>
                            <Link to="/dashboard" className="nav-button">
                                Open Dashboard
                                <ArrowRight size={16} />
                            </Link>

                            <div className="user-info">
                                {user.avatarUrl && (
                                    <img
                                        src={user.avatarUrl}
                                        alt="Profile"
                                        className="user-avatar"
                                    />
                                )}

                                <span>{user.username}</span>
                            </div>

                            <button
                                className="logout-button"
                                onClick={handleLogout}
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <button
                            className="nav-button"
                            onClick={handleLogin}
                        >
                            Login with GitHub
                        </button>
                    )}
                </div>
            </nav>

            <main className="hero">
                <div className="hero-content">
                    <span className="eyebrow">
                        YOUR PERSONAL AI PROMPT LIBRARY
                    </span>

                    <h1>
                        Save your best prompts.
                        <span> Improve your AI workflow.</span>
                    </h1>

                    <p>
                        Keep all your useful AI prompts in one place.
                        Organize, review and improve your prompts
                        whenever you need them.
                    </p>

                    {loading ? (
                        <button className="primary-button" disabled>
                            Loading...
                        </button>
                    ) : user ? (
                        <Link to="/dashboard" className="primary-button">
                            Go to Dashboard
                            <ArrowRight size={18} />
                        </Link>
                    ) : (
                        <button
                            className="primary-button"
                            onClick={handleLogin}
                        >
                            Get Started with GitHub
                        </button>
                    )}
                </div>

                <div className="feature-grid">
                    <div className="feature-card">
                        <BookOpen size={25} />
                        <h3>Organize</h3>
                        <p>
                            Keep your prompts organized by project
                            and category.
                        </p>
                    </div>

                    <div className="feature-card">
                        <Sparkles size={25} />
                        <h3>Improve</h3>
                        <p>
                            Track prompt versions and evaluate
                            their usefulness.
                        </p>
                    </div>

                    <div className="feature-card">
                        <ShieldCheck size={25} />
                        <h3>Private</h3>
                        <p>
                            Keep your personal prompt collection secure.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default LandingPage;