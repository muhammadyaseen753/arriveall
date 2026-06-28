import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        ARRIVE<span>ALL</span>
      </Link>
      <ul className="nav-links">
        <li>
          <NavLink to="/hotels" className={({ isActive }) => (isActive ? "active" : "")}>
            Hotels
          </NavLink>
        </li>
        <li>
          <NavLink to="/track" className={({ isActive }) => (isActive ? "active" : "")}>
            Track Booking
          </NavLink>
        </li>
        {isAdmin && (
          <li>
            <NavLink to="/admin" className={({ isActive }) => (isActive ? "active" : "")}>
              Admin
            </NavLink>
          </li>
        )}
      </ul>
      {user ? (
        <button className="nav-cta nav-cta-ghost" onClick={handleLogout}>
          Log out
        </button>
      ) : (
        <Link to="/admin/login" className="nav-cta">
          Hotel / Admin
        </Link>
      )}
    </nav>
  );
}
