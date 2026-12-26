import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api";

const same = (a, b) =>
  String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();

function RelatedSarees({ product }) {
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    API.get("/products")
      .then(({ data }) => {
        if (!active) return;

        // Score: fabric aur occasion dono same = 3, sirf fabric = 2, sirf occasion = 1
        const ranked = data
          .filter((p) => p._id !== product._id)
          .map((p) => ({
            p,
            score:
              (same(p.fabric, product.fabric) ? 2 : 0) +
              (same(p.occasion, product.occasion) ? 1 : 0),
          }))
          .sort((a, b) => b.score - a.score);

        setItems(ranked.slice(0, 4).map((r) => r.p));
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [product._id, product.fabric, product.occasion]);

  if (failed) return null;

  return (
    <section className="mt-10">
      <h2 className="font-heading text-2xl font-bold text-maroon">
        You May Also Like
      </h2>
      <p className="text-sm text-gray-600 mb-4">Aap Ye Bhi Pasand Karenge</p>

      {items === null && <p>Loading...</p>}
      {items && items.length === 0 && (
        <p className="text-gray-600">Abhi aur sarees available nahi hain.</p>
      )}

      {items && items.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((p) => (
            <div
              key={p._id}
              className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden flex flex-col"
            >
              <Link
                to={`/products/${p._id}`}
                className="block h-40 md:h-52 bg-blush"
              >
                {p.images?.[0] && (
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    loading="lazy"
                    className="h-full w-full object-cover hover:scale-105 transition duration-300"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                )}
              </Link>

              <div className="p-3 flex flex-col flex-1">
                <Link to={`/products/${p._id}`}>
                  <h3 className="font-semibold text-maroon leading-snug hover:underline">
                    {p.name}
                  </h3>
                </Link>
                <p className="mt-1 text-lg font-bold text-gold">₹{p.price}</p>
                <Link
                  to={`/products/${p._id}`}
                  className="mt-auto pt-3 block text-center border border-maroon text-maroon py-1 rounded text-sm hover:bg-blush"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default RelatedSarees;