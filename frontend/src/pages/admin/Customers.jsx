import { useState } from "react";
import useAdminFetch from "../../utils/useAdminFetch";
import { formatRupees, formatDateTime } from "../../utils/adminHelpers";
import AdminOnly from "../../components/admin/AdminOnly";
import AdminNav from "../../components/admin/AdminNav";

function CustomersContent() {
  const [search, setSearch] = useState("");
  const { data, error, loading } = useAdminFetch("/admin/dashboard/customers", {});

  const q = search.trim().toLowerCase();
  const list = (data || []).filter(
    (c) =>
      !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
  );

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="font-heading text-3xl font-bold text-maroon mb-4">
        Customer Management
      </h1>
      <AdminNav />

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Name ya email se search karo"
        className="border rounded px-3 py-2 bg-white w-full md:w-1/2 mb-4"
      />

      <section className="bg-white rounded-lg shadow p-4">
        {error && <p className="text-red-600">{error}</p>}
        {loading && <p>Loading customers...</p>}
        {data && list.length === 0 && (
          <p className="text-gray-600">Koi customer nahi mila.</p>
        )}
        {data && list.length > 0 && (
          <>
            <p className="text-sm text-gray-600 mb-2">
              Total customers: {list.length}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600 border-b">
                    <th className="py-2 pr-2">Name</th>
                    <th className="py-2 pr-2">Email</th>
                    <th className="py-2 pr-2">Joined</th>
                    <th className="py-2 pr-2 text-right">Orders</th>
                    <th className="py-2 pr-2 text-right">Total spent (Paid)</th>
                    <th className="py-2">Last order</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => (
                    <tr key={c._id} className="border-b last:border-0">
                      <td className="py-2 pr-2 font-medium">{c.name}</td>
                      <td className="py-2 pr-2">{c.email}</td>
                      <td className="py-2 pr-2 whitespace-nowrap">
                        {formatDateTime(c.joinedAt)}
                      </td>
                      <td className="py-2 pr-2 text-right">{c.orderCount}</td>
                      <td className="py-2 pr-2 text-right">
                        {formatRupees(c.totalSpent)}
                      </td>
                      <td className="py-2 whitespace-nowrap">
                        {formatDateTime(c.lastOrder)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function Customers() {
  return (
    <AdminOnly>
      <CustomersContent />
    </AdminOnly>
  );
}

export default Customers;
