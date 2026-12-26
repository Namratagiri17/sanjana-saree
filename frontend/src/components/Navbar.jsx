import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function Icon({ children }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      {children}
    </svg>
  );
}

const HeartIcon = () => (
  <Icon>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </Icon>
);

const CartIcon = () => (
  <Icon>
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </Icon>
);

const UserIcon = () => (
  <Icon>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </Icon>
);

const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </Icon>
);

const MenuIcon = () => (
  <Icon>
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </Icon>
);

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -top-2 -right-2 bg-gold text-maroon text-xs font-bold rounded-full h-5 min-w-5 px-1 flex items-center justify-center">
      {count}
    </span>
  );
}

function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const { count: wishCount } = useWishlist();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const searchForm = (className) => (
    <form onSubmit={handleSearch} className={className}>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search sarees by name or category..."
        className="w-full rounded-l px-3 py-2 text-gray-800 bg-white outline-none"
      />
      <button
        type="submit"
        aria-label="Search"
        className="bg-gold text-maroon px-3 rounded-r"
      >
        <SearchIcon />
      </button>
    </form>
  );

  const links = [
    { label: "Home", to: "/" },
    { label: "Shop", to: "/products" },
    { label: "Categories", to: "/#categories" },
    { label: "New Arrivals", to: "/#new-arrivals" },
    { label: "Best Sellers", to: "/#best-sellers" },
    { label: "About Us", to: "/about" },
    { label: "Contact Us", to: "/contact" },
  ];

  if (user) links.push({ label: "My Orders", to: "/orders" });
  if (user?.role === "admin") {
    links.push({ label: "Dashboard", to: "/admin" });
    links.push({ label: "Manage Products", to: "/admin/products" });
    links.push({ label: "Manage Orders", to: "/admin/orders" });
    links.push({ label: "Inventory", to: "/admin/inventory" });
    links.push({ label: "Sales Analytics", to: "/admin/analytics" });
    links.push({ label: "Customers", to: "/admin/customers" });
  }

  return (
    <header className="sticky top-0 z-50 bg-maroon text-cream shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-3 py-3">
          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            <MenuIcon />
          </button>

          <Link
            to="/"
            className="font-heading text-xl md:text-2xl font-bold text-gold"
          >
            Sanjan Saree Collection
          </Link>

          {searchForm("hidden md:flex flex-1 max-w-md mx-auto")}

          <div className="ml-auto flex items-center gap-4">
            <Link to="/wishlist" aria-label="Wishlist" className="relative hover:text-gold">
              <HeartIcon />
              <Badge count={wishCount} />
            </Link>

            <Link to="/cart" aria-label="Cart" className="relative hover:text-gold">
              <CartIcon />
              <Badge count={totalItems} />
            </Link>

            {user ? (
              <div className="hidden sm:flex items-center gap-3 text-sm">
                <span className="text-gold">
                  Hi, {user.name}
                  {user.role === "admin" && (
                    <span className="ml-2 bg-gold text-maroon text-xs font-bold px-2 py-0.5 rounded">
                      ADMIN
                    </span>
                  )}
                </span>
                <button onClick={handleLogout} className="hover:text-gold">
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-sm">
                <Link to="/login" aria-label="Login" className="hover:text-gold">
                  <UserIcon />
                </Link>
                <Link to="/register" className="hidden sm:block hover:text-gold">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>

        <nav className="hidden md:flex flex-wrap gap-6 pb-3 text-sm">
          {links.map((l) => (
            <Link key={l.label} to={l.to} className="hover:text-gold">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-white/20 px-4 py-3 space-y-3 bg-maroon">
          {searchForm("flex")}
          <nav className="flex flex-col gap-3">
            {links.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className="hover:text-gold"
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <button onClick={handleLogout} className="text-left hover:text-gold">
                Logout ({user.name})
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="hover:text-gold">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="hover:text-gold">
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;