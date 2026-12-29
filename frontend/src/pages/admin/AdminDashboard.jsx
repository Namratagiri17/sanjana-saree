import { useState } from "react";
import { Link } from "react-router-dom";
import useAdminFetch from "../../utils/useAdminFetch";
import {
  formatRupees,
  formatDateTime,
  statusBadge,
  rangeParams,
  rangeTitle,
} from "../../utils/adminHelpers";
import AdminOnly from "../../components/admin/AdminOnly";
import AdminNav from "../../components/admin/AdminNav";
import DateFilter from "../../components/admin/DateFilter";
import SalesChart from "../../components/admin/SalesChart";

const PERIODS = [
  ["daily", "Daily"],
  ["weekly", "Weekly"],
  ["monthly", "Monthly"],
  ["yearly", "Yearly"],
];

function StatCard({ icon, label, value, lines = [] }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 border-t-4 border-gold">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">{label}</p>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="mt-1 text-2xl font-bold text-maroon">{value}</p>
      {lines.map((l, i) => (
        <p key={i} className="text-xs text-gray-500">
          {l}
        </p>
      ))}
    </div>
  );
}

function Section({ title, children, action }) {
  return (
    <section className="bg-white rounded-lg shadow p-4 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="font-heading text-xl font-bold text-maroon">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Thumb({ src, alt }) {
  return (
    <div className="h-12 w-12 rounded bg-blush overflow-hidden flex-shrink-0">
      {src && (
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      )}
    </div>
  );
}

function DashboardContent() {
  const [filter, setFilter] = useState({ range: "all", from: "", to: "" });
  const [period, setPeriod] = useState("daily");

  const params = rangeParams(filter);
  const label = rangeTitle(filter);

  const overview = useAdminFetch("/admin/dashboard/overview", params, 60000);
  const sales = useAdminFetch("/admin/dashboard/sales", { ...params, period }, 60000);
  const top = useAdminFetch("/admin/dashboard/top-products", { ...params, limit: 5 }, 60000);
  const low = useAdminFetch("/admin/dashboard/low-stock", { threshold: 5 }, 60000);
  const recent = useAdminFetch("/admin/dashboard/recent-orders", { limit: 10 }, 60000);

  const refreshAll = () => {
    overview.refresh();
    sales.refresh();
    top.refresh();
    low.refresh();
    recent.refresh();
  };

  const o = overview.data;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="font-heading text-3xl font-bold text-maroon">
          Admin Dashboard
        </h1>
        <button
          onClick={refreshAll}
          className="border border-maroon text-maroon px-4 py-1.5 rounded hover:bg-blush"
        >
          Refresh
        </button>
      </div>

      <AdminNav />
      <DateFilter value={filter} onChange={setFilter} />

      <p className="mt-3 text-sm text-gray-700">
        Showing: <span className="font-semibold text-maroon">{label}</span>.
        Orders aur sales is range ke hain. Neeche "All time" wale numbers poore
        record ke hain. Products aur Customers hamesha all-time hote hain.
        Data har 1 minute mein apne aap update hota hai.
      </p>

      {overview.error && <p className="mt-4 text-red-600">{overview.error}</p>}
      {overview.loading && <p className="mt-4">Loading dashboard...</p>}

      {o && (
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            icon="📦"
            label={`Total Orders (${label})`}
            value={o.orders.total}
            lines={[
              `New: ${o.orders.new} • Pending: ${o.orders.pending}`,
              `All time: ${o.orders.allTime}`,
            ]}
          />
          <StatCard
            icon="💰"
            label={`Total Sales (${label})`}
            value={formatRupees(o.sales.total)}
            lines={[
              `Net sales: ${formatRupees(o.sales.net)}`,
              `Payment pending: ${formatRupees(o.sales.pendingPayment)}`,
              `All time: ${formatRupees(o.sales.allTime)}`,
            ]}
          />
          <StatCard
            icon="🧵"
            label="Total Products"
            value={o.products.total}
            lines={[
              `Low stock: ${o.products.lowStock} • Out of stock: ${o.products.outOfStock}`,
            ]}
          />
          <StatCard
            icon="👥"
            label="Total Customers"
            value={o.customers.total}
            lines={
              o.customers.newInRange !== null
                ? [`New in ${label}: ${o.customers.newInRange}`]
                : []
            }
          />
          <StatCard
            icon="⏳"
            label={`Pending Orders (${label})`}
            value={o.orders.pending}
            lines={["Placed, Confirmed ya Packed"]}
          />
          <StatCard
            icon="❌"
            label={`Cancelled Orders (${label})`}
            value={o.orders.cancelled}
          />
        </div>
      )}

      <Section
        title="Sales Analytics"
        action={
          <div className="flex flex-wrap gap-2">
            {PERIODS.map(([value, text]) => (
              <button
                key={value}
                onClick={() => setPeriod(value)}
                className={`px-3 py-1 rounded text-sm border ${
                  period === value
                    ? "bg-maroon text-cream border-maroon"
                    : "border-maroon text-maroon hover:bg-blush"
                }`}
              >
                {text}
              </button>
            ))}
          </div>
        }
      >
        {sales.error && <p className="text-red-600">{sales.error}</p>}
        {sales.loading && <p>Loading chart...</p>}
        {sales.data && (
          <>
            <SalesChart points={sales.data.points} period={period} />
            <p className="mt-2 text-xs text-gray-500">
              Sirf Paid aur non-cancelled orders ginte hain. All Time par chart
              chhota rakhne ke liye daily mein last 30 din, weekly mein last 12
              hafte aur monthly mein last 12 mahine dikhte hain.
            </p>
          </>
        )}
      </Section>

      <Section title="Top Selling Sarees">
        {top.error && <p className="text-red-600">{top.error}</p>}
        {top.loading && <p>Loading...</p>}
        {top.data && top.data.length === 0 && (
          <p className="text-gray-600">
            Is range mein abhi koi sale nahi hui. (Order ko Paid mark karne par
            wo yahan ginta hai.)
          </p>
        )}
        {top.data && top.data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600 border-b">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 pr-2">Saree</th>
                  <th className="py-2 pr-2">Category</th>
                  <th className="py-2 pr-2 text-right">Qty sold</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {top.data.map((p, i) => (
                  <tr key={p.productId} className="border-b last:border-0">
                    <td className="py-2 pr-2">{i + 1}</td>
                    <td className="py-2 pr-2">
                      <div className="flex items-center gap-3">
                        <Thumb src={p.image} alt={p.name} />
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-2 pr-2 capitalize">{p.category}</td>
                    <td className="py-2 pr-2 text-right">{p.quantity}</td>
                    <td className="py-2 text-right">{formatRupees(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section
        title="Low Stock Alert"
        action={
          <Link
            to="/admin/inventory"
            className="bg-maroon text-cream px-4 py-1.5 rounded text-sm hover:bg-gold"
          >
            Manage Inventory
          </Link>
        }
      >
        {low.error && <p className="text-red-600">{low.error}</p>}
        {low.loading && <p>Loading...</p>}
        {low.data && low.data.products.length === 0 && (
          <p className="text-gray-600">
            Sabhi sarees ka stock {low.data.threshold} se zyada hai.
          </p>
        )}
        {low.data && low.data.products.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600 border-b">
                  <th className="py-2 pr-2">Saree</th>
                  <th className="py-2 pr-2">Product ID</th>
                  <th className="py-2 pr-2">Stock</th>
                  <th className="py-2 pr-2">Status</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {low.data.products.map((p) => (
                  <tr key={p._id} className="border-b last:border-0">
                    <td className="py-2 pr-2">
                      <div className="flex items-center gap-3">
                        <Thumb src={p.image} alt={p.name} />
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-2 pr-2">{p.productId}</td>
                    <td className="py-2 pr-2">{p.stock}</td>
                    <td className="py-2 pr-2">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          p.status === "Out of Stock"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      <Link to="/admin/inventory" className="text-maroon underline">
                        Update stock
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section
        title="Recent Orders"
        action={
          <Link to="/admin/orders" className="text-maroon underline text-sm">
            Saare orders
          </Link>
        }
      >
        {recent.error && <p className="text-red-600">{recent.error}</p>}
        {recent.loading && <p>Loading...</p>}
        {recent.data && recent.data.length === 0 && (
          <p className="text-gray-600">Abhi koi order nahi hai.</p>
        )}
        {recent.data && recent.data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600 border-b">
                  <th className="py-2 pr-2">Order ID</th>
                  <th className="py-2 pr-2">Customer</th>
                  <th className="py-2 pr-2">Date</th>
                  <th className="py-2 pr-2 text-right">Total</th>
                  <th className="py-2 pr-2">Payment</th>
                  <th className="py-2 pr-2">Status</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {recent.data.map((r) => (
                  <tr key={r._id} className="border-b last:border-0">
                    <td className="py-2 pr-2 font-medium">#{r.orderId}</td>
                    <td className="py-2 pr-2">{r.customer}</td>
                    <td className="py-2 pr-2 whitespace-nowrap">
                      {formatDateTime(r.createdAt)}
                    </td>
                    <td className="py-2 pr-2 text-right">
                      {formatRupees(r.totalAmount)}
                    </td>
                    <td className="py-2 pr-2">
                      {r.paymentMethod}{" "}
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${statusBadge(
                          r.paymentStatus
                        )}`}
                      >
                        {r.paymentStatus}
                      </span>
                    </td>
                    <td className="py-2 pr-2">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${statusBadge(
                          r.orderStatus
                        )}`}
                      >
                        {r.orderStatus}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      <Link
                        to={`/orders/${r._id}/track`}
                        className="text-maroon underline whitespace-nowrap"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}

function AdminDashboard() {
  return (
    <AdminOnly>
      <DashboardContent />
    </AdminOnly>
  );
}

export default AdminDashboard;
