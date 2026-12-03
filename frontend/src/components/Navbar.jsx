import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="bg-maroon text-cream px-6 py-4 flex items-center justify-between">
      <Link to="/" className="text-2xl font-bold text-gold">
        Sanjana Saree Collection
      </Link>

      <div className="flex gap-6 items-center">
        <Link to="/" className="hover:text-gold">Home</Link>
        <Link to="/products" className="hover:text-gold">Sarees</Link>
        <Link to="/cart" className="hover:text-gold">Cart ({totalItems})</Link>

        {user ? (
          <>
            <span className="text-gold">Hi, {user.name}</span>
            <button onClick={handleLogout} className="hover:text-gold">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-gold">Login</Link>
            <Link to="/register" className="hover:text-gold">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;