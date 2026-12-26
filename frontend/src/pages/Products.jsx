import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../api";
import ProductCard from "../components/ProductCard";

function PriceFilter({ initialMin, initialMax, onApply, onClear }) {
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);
  const [error, setError] = useState("");

  const handleApply = (e) => {
    e.preventDefault();

    const lo = min === "" ? null : Number(min);
    const hi = max === "" ? null : Number(max);

    if (lo === null && hi === null) {
      setError("Kam se kam ek price likho.");
      return;
    }
    if (
      (lo !== null && (!Number.isFinite(lo) || lo < 0)) ||
      (hi !== null && (!Number.isFinite(hi) || hi < 0))
    ) {
      setError("Price 0 ya usse zyada honi chahiye.");
      return;
    }
    if (lo !== null && hi !== null && lo > hi) {
      setError("Minimum price maximum price se zyada nahi ho sakti.");
      return;
    }

    setError("");
    onApply(lo, hi);
  };

  const handleClear = () => {
    setMin("");
    setMax("");
    setError("");
    onClear();
  };

  return (
    <form onSubmit={handleApply} className="bg-white p-4 rounded-lg shadow mb-4">
      <p className="font-semibold text-maroon mb-2">Price Range</p>

      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <label className="text-sm flex-1">
          Minimum Price (₹)
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            placeholder="e.g. 1000"
            className="block w-full border rounded px-3 py-2 mt-1 bg-white"
          />
        </label>

        <label className="text-sm flex-1">
          Maximum Price (₹)
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={max}
            onChange={(e) => setMax(e.target.value)}
            placeholder="e.g. 5000"
            className="block w-full border rounded px-3 py-2 mt-1 bg-white"
          />
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 sm:flex-none bg-maroon text-cream px-5 py-2 rounded hover:bg-gold"
          >
            Apply Filter
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="flex-1 sm:flex-none border border-maroon text-maroon px-5 py-2 rounded hover:bg-blush"
          >
            Clear Filter
          </button>
        </div>
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </form>
  );
}

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const fabric = searchParams.get("fabric") || "";
  const occasion = searchParams.get("occasion") || "";
  const sort = searchParams.get("sort") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";

  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const applyPrice = (lo, hi) => {
    const next = new URLSearchParams(searchParams);
    if (lo !== null) next.set("minPrice", String(lo));
    else next.delete("minPrice");
    if (hi !== null) next.set("maxPrice", String(hi));
    else next.delete("maxPrice");
    setSearchParams(next, { replace: true });
  };

  const clearPrice = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("minPrice");
    next.delete("maxPrice");
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let active = true;

    API.get("/products", {
      params: {
        search: search || undefined,
        fabric: fabric || undefined,
        occasion: occasion || undefined,
        sort: sort || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
      },
    })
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
  }, [search, fabric, occasion, sort, minPrice, maxPrice]);

  const hasPrice = Boolean(minPrice || maxPrice);
  const hasFilters = search || fabric || occasion || sort || hasPrice;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="font-heading text-3xl font-bold text-maroon mb-4">
        Our Sarees
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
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

      <PriceFilter
        key={`${minPrice}-${maxPrice}`}
        initialMin={minPrice}
        initialMax={maxPrice}
        onApply={applyPrice}
        onClear={clearPrice}
      />

      {hasPrice && (
        <p className="mb-3 text-sm text-gray-700">
          Price filter:{" "}
          <span className="font-semibold text-maroon">
            {minPrice ? `₹${minPrice}` : "₹0"} –{" "}
            {maxPrice ? `₹${maxPrice}` : "no limit"}
          </span>
        </p>
      )}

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
        <p className="bg-white p-4 rounded-lg shadow text-center">
          {hasPrice
            ? "No sarees found in this price range."
            : "Koi saree nahi mili. Filters badal kar try karo."}
        </p>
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