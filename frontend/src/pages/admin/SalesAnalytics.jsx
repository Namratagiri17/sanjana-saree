import { useState } from "react";
import useAdminFetch from "../../utils/useAdminFetch";
import { formatRupees, rangeParams, rangeTitle } from "../../utils/adminHelpers";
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

function AnalyticsContent() {
  const [filter, setFilter] = useState({ range: "30d", from: "", to: "" });
  const [period, setPeriod] = useState("daily");

  const params = rangeParams(filter);
  const label = rangeTitle(filter);

  const overview = useAdminFetch("/admin/dashboard/overview", params, 60000);
  const sales = useAdminFetch("/admin/dashboard/sales", { ...params, period }, 60000);

  const o = overview.data;
  const s = sales.data;
  const average =
    o && o.sales.paidOrders > 0 ? o.sales.total / o.sales.paidOrders : 0;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="font-heading text-3xl font-bold text-maroon mb-4">
        Sales Analytics
      </h1>
      <AdminNav />
      <DateFilter value={filter} onChange={setFilter} />

      <p className="mt-3 text-sm text-gray-700">
        Showing: <span className="font-semibold text-maroon">{label}</span>
      </p>

      {overview.error && <p className="mt-3 text-red-600">{overview.error}</p>}

      {o && (
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ["Total Sales", formatRupees(o.sales.total)],
            ["Net Sales", formatRupees(o.sales.net)],
            ["Paid Orders", o.sales.paidOrders],
            ["Average Order Value", formatRupees(average)],
          ].map(([name, value]) => (
            <div
              key={name}
              className="bg-white rounded-lg shadow p-4 border-t-4 border-gold"
            >
              <p className="text-sm text-gray-600">{name}</p>
              <p className="text-xl font-bold text-maroon">{value}</p>
            </div>
          ))}
        </div>
      )}

      <section className="bg-white rounded-lg shadow p-4 mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="font-heading text-xl font-bold text-maroon">
            Sales Chart
          </h2>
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
        </div>

        {sales.error && <p className="text-red-600">{sales.error}</p>}
        {sales.loading && <p>Loading chart...</p>}
        {s && <SalesChart points={s.points} period={period} />}
      </section>

      {s && s.points.length > 0 && (
        <section className="bg-white rounded-lg shadow p-4 mt-6">
          <h2 className="font-heading text-xl font-bold text-maroon mb-3">
            Sales Table
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600 border-b">
                  <th className="py-2 pr-2">Period</th>
                  <th className="py-2 pr-2 text-right">Orders</th>
                  <th className="py-2 text-right">Sales</th>
                </tr>
              </thead>
              <tbody>
                {s.points.map((p) => (
                  <tr key={p.label} className="border-b last:border-0">
                    <td className="py-2 pr-2">{p.label}</td>
                    <td className="py-2 pr-2 text-right">{p.orders}</td>
                    <td className="py-2 text-right">{formatRupees(p.sales)}</td>
                  </tr>
                ))}
                <tr className="font-bold">
                  <td className="py-2 pr-2">Total</td>
                  <td className="py-2 pr-2 text-right">{s.totalOrders}</td>
                  <td className="py-2 text-right">{formatRupees(s.totalSales)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="bg-cream border rounded-lg p-4 mt-6 text-sm text-gray-700">
        <h2 className="font-semibold text-maroon mb-2">Sales kaise ginti jaati hai</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Sirf wahi orders jinka payment status Paid hai aur jo Cancelled nahi hain.</li>
          <li>COD order tab ginta hai jab admin use Manage Orders mein Paid mark kare.</li>
          <li>Pending payment aur cancelled orders sales mein nahi ginte.</li>
          <li>Abhi refund ya return ka record nahi hai, isliye Net Sales aur Total Sales barabar hain.</li>
          <li>Har order ek hi baar ginta hai, kyunki database mein har order ek alag record hai.</li>
          <li>Din, hafta aur mahine ki seema India ke samay (IST) ke hisaab se hai.</li>
        </ul>
      </section>
    </div>
  );
}

function SalesAnalytics() {
  return (
    <AdminOnly>
      <AnalyticsContent />
    </AdminOnly>
  );
}

export default SalesAnalytics;
