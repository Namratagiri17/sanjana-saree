import { useState, useEffect } from "react";
import API from "../api";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";

function Products() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [fabric, setFabric] = useState("");
  const [occasion, setOccasion] = useState(searchParams.get("occasion") || "");
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await API.get("/products", {
          params: { search, fabric, occasion, sort },
        });
        setProducts(data);
        setError("");
      } catch {
        setError("Sarees load nahi ho payi. Backend server chal raha hai ya nahi, check karo.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, fabric, occasion, sort]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-maroon mb-4">Our Sarees</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
        <input
          type="text"
          placeholder="Search sarees by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        />

        <select
          value={fabric}
          onChange={(e) => setFabric(e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="">All Fabrics</option>
          <option value="Silk">Silk</option>
          <option value="Cotton">Cotton</option>
          <option value="Georgette">Georgette</option>
        </select>

        <select
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="">All Occasions</option>
          <option value="wedding">Wedding</option>
          <option value="festival">Festival</option>
          <option value="office">Office</option>
          <option value="party">Party</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="">Newest first</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {loading && <p>Loading sarees...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p>Koi saree nahi mili.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default Products;