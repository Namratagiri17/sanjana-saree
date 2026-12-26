import { NavLink } from "react-router-dom";

const ITEMS = [
  { label: "Dashboard", to: "/admin", end: true },
  { label: "Manage Products", to: "/admin/products" },
  { label: "Manage Orders", to: "/admin/orders" },
  { label: "Inventory", to: "/admin/inventory" },
  { label: "Sales Analytics", to: "/admin/analytics" },
  { label: "Customers", to: "/admin/customers" },
];

function AdminNav() {
  return (
    <nav className="flex flex-wrap gap-2 mb-6">
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `px-4 py-1.5 rounded-full text-sm border ${
              isActive
                ? "bg-maroon text-cream border-maroon"
                : "bg-white text-maroon border-maroon hover:bg-blush"
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export default AdminNav;