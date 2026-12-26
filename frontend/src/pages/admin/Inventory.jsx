import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api";
import useAdminFetch from "../../utils/useAdminFetch";
import { formatRupees, shortId, stockInfo } from "../../utils/adminHelpers";
import AdminOnly from "../../components/admin/AdminOnly";
import AdminNav from "../../components/admin/AdminNav";

function InventoryRow({ product, threshold, onSaved }) {
  const [value, setValue] = useState(String(product.stock));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const info = stockInfo(product.stock, threshold);

  const save = async () => {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0) {
      setMsg("Valid number likho");
      return;
    }
    setSaving(true);
    setMsg("");
    try {
      await API.put(`/products/${product._id}`, { stock: n });
      setMsg("Saved ✓");
      onSaved();
    } catch (err) {
      setMsg(err.response?.data?.message || "Update nahi hua");
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr className="border-b last:border-0">
      <td className="py-2 pr-2">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded bg-blush overflow-hidden flex-shrink-0">
            {product.images?.[0] && (
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            )}
          </div>
          <span className="font-medium">{product.name}</span>
        </div>
      </td>
      <td className="py-2 pr-2">{shortId(product._id)}</td>
      <td className="py-2 pr-2">{formatRupees(product.price)}</td>
      <td className="py-2 pr-2">{product.stock}</td>
      <td className="py-2 pr-2">
        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${info.cls}`}>
          {info.label}
        </span>
      </td>
      <td className="py-2">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="border rounded px-2 py-1 w-20 bg-white"
          />
          <button
            onClick={save}
            disabled={saving}
            className="bg-maroon text-cream px-3 py-1 rounded text-sm hover:bg-gold disabled:opacity-50"
          >
            {saving ? "..." : "Save"}
          </button>
          {msg && <span className="text-xs text-gray-600">{msg}</span>}
        </div>
      </td>
    </tr>
  );
}

function InventoryContent() {
  const [threshold, setThreshold] = useState(5);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const { data, error, loading, refresh } = useAdminFetch("/products", {});

  const limit = Number(threshold) > 0 ? Number(threshold) : 5;
  const list = (data || []).filter((p) => {
    if (search && !p.name.toLowerCase().includes(search.trim().toLowerCase())) {
      return false;
    }
    if (filter === "out") return p.stock <= 0;
    if (filter === "low") return p.stock > 0 && p.stock < limit;
    return true;
  });

  const lowCount = (data || []).filter((p) => p.stock > 0 && p.stock < limit).length;
  const outCount = (data || []).filter((p) => p.stock <= 0).length;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="font-heading text-3xl font-bold text-maroon mb-4">
        Inventory Management
      </h1>
      <AdminNav />

      <div className="bg-white p-4 rounded-lg shadow flex flex-wrap items-end gap-4">
        <label className="text-sm">
          Low stock threshold
          <input
            type="number"
            min="1"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className="block border rounded px-3 py-2 mt-1 w-28 bg-white"
          />
        </label>

        <label className="text-sm flex-1 min-w-40">
          Search saree
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Saree ka naam..."
            className="block border rounded px-3 py-2 mt-1 w-full bg-white"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {[
            ["all", `All (${(data || []).length})`],
            ["low", `Low Stock (${lowCount})`],
            ["out", `Out of Stock (${outCount})`],
          ].map(([value, text]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-3 py-1 rounded text-sm border ${
                filter === value
                  ? "bg-maroon text-cream border-maroon"
                  : "border-maroon text-maroon hover:bg-blush"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-white rounded-lg shadow p-4 mt-4">
        {error && <p className="text-red-600">{error}</p>}
        {loading && <p>Loading products...</p>}
        {data && list.length === 0 && (
          <p className="text-gray-600">Koi saree nahi mili.</p>
        )}
        {data && list.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600 border-b">
                  <th className="py-2 pr-2">Saree</th>
                  <th className="py-2 pr-2">Product ID</th>
                  <th className="py-2 pr-2">Price</th>
                  <th className="py-2 pr-2">Stock</th>
                  <th className="py-2 pr-2">Status</th>
                  <th className="py-2">Update stock</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <InventoryRow
                    key={p._id}
                    product={p}
                    threshold={limit}
                    onSaved={refresh}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-sm text-gray-600">
          Naam, price, photo ya description badalne ke liye{" "}
          <Link to="/admin/products" className="text-maroon underline">
            Manage Products
          </Link>{" "}
          kholo.
        </p>
      </section>
    </div>
  );
}

function Inventory() {
  return (
    <AdminOnly>
      <InventoryContent />
    </AdminOnly>
  );
}

export default Inventory;