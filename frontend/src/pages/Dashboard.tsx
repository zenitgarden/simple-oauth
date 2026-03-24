import { useAuth } from "../context/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="page">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  // Generate initials for users without avatar (email/password users)
  const initials = user.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="page">
      <div className="card dashboard-card">
        <div className="user-info">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.displayName}
              className="avatar"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="avatar avatar-initials">{initials}</div>
          )}
          <div>
            <h1>{user.displayName}</h1>
            <p className="email">{user.email}</p>
          </div>
        </div>
        <div className="divider" />
        <p className="welcome-text">
          You're signed in successfully. Your session is active.
        </p>
        <button className="btn-logout" onClick={handleLogout} id="logout-button">
          Sign out
        </button>
      </div>
    </div>
  );
}
