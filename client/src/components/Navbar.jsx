import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav>
      <Link to="/">RecyLink</Link>
      {user ? (
        <>
          <Link to="/listings/new">Create Listing</Link>
          <Link to="/listings">Listings</Link>
          <Link to="/my-pickups">My Pickups</Link>
          <span>{user.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </>
        
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;