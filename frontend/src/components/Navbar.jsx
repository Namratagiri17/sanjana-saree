import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="bg-maroon text-cream px-6 py-4 flex items-center justify-between">
      <Link to="/" className="text-2xl font-bold text-gold">
        Sanjana Saree Collection
      </Link>

      <div className="flex gap-6 items-center">
        <Link to="/" className="hover:text-gold">Home</Link>
        <Link to="/products" className="hover:text-gold">Sarees</Link>
        <Link to="/cart" className="hover:text-gold">Cart</Link>
        <Link to="/login" className="hover:text-gold">Login</Link>
      </div>
    </nav>
  );
}

export default Navbar;