import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../api";
import ProductCard from "../components/ProductCard";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const fabric = searchParams.get("fabric") || "";
  const occasion = searchParams.get("occasion") || "";
  const sort = searchParams.get("sort") || "";

  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let active = true;

    API.get("/products", { params: { search, fabric, occasion, sort } })
      .then(({ data }) => {
        if (active) {
          setProducts(data);
          setError("");
        }
      })
      .catch(() => {
        if (active) {
          setError("Sarees load nahi ho payi. Thodi der baad dobara try karo.");
        }
      });

    return () => {
      active = false;
    };
  }, [search, fabric, occasion, sort]);

  const hasFilters = search || fabric || occasion || sort;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="font-heading text-3xl font-bold text-maroon mb-4">
        Our Sarees
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
        <input
          type="text"
          placeholder="Search sarees by name or category..."
          value={search}
          onChange={(e) => setParam("search", e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        />

        <select
          value={fabric}
          onChange={(e) => setParam("fabric", e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="">All Fabrics</option>
          <option value="Silk">Silk</option>
          <option value="Cotton">Cotton</option>
          <option value="Georgette">Georgette</option>
          <option value="Chiffon">Chiffon</option>
        </select>

        <select
          value={occasion}
          onChange={(e) => setParam("occasion", e.target.value)}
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
          onChange={(e) => setParam("sort", e.target.value)}
          className="border rounded px-3 py-2 bg-white"
        >
          <option value="">Newest first</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {hasFilters && (
        <button
          onClick={() => setSearchParams({}, { replace: true })}
          className="mb-4 text-sm text-maroon underline"
        >
          Clear all filters
        </button>
      )}

      {error && <p className="text-red-600">{error}</p>}
      {!error && products === null && <p>Loading sarees...</p>}
      {!error && products && products.length === 0 && (
        <p>Koi saree nahi mili. Filters badal kar try karo.</p>
      )}

      {products && products.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;