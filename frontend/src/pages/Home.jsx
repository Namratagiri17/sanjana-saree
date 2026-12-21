import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import API from "../api";
import ProductCard from "../components/ProductCard";
import StarRating from "../components/StarRating";
import { HERO_IMAGE, CATEGORIES, COLLECTIONS, FEATURES } from "../data/homeData";

const TILE_GRADIENTS = [
  "from-maroon to-[#2b0a14]",
  "from-[#8a2a46] to-maroon",
  "from-gold to-maroon",
  "from-[#5a1429] to-gold",
];

function useFetch(url) {
  const [state, setState] = useState({ data: null, error: false });

  useEffect(() => {
    let active = true;

    API.get(url)
      .then(({ data }) => {
        if (active) setState({ data, error: false });
      })
      .catch(() => {
        if (active) setState({ data: null, error: true });
      });

    return () => {
      active = false;
    };
  }, [url]);

  return state;
}

function SectionTitle({ title, subtitle }) {
  return (
    <div className="text-center mb-8">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-maroon">
        {title}
      </h2>
      {subtitle && <p className="mt-2 text-gray-600">{subtitle}</p>}
      <div className="mt-3 mx-auto h-1 w-16 bg-gold rounded" />
    </div>
  );
}

function ImageTile({ image, title, to, index, tall }) {
  return (
    <Link
      to={to}
      className={`group relative block overflow-hidden rounded-lg shadow bg-gradient-to-br ${
        TILE_GRADIENTS[index % TILE_GRADIENTS.length]
      } ${tall ? "h-56 md:h-64" : "h-40 md:h-48"}`}
    >
      {image && (
        <img
          src={image}
          alt={title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition duration-500"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-3 text-cream">
        <h3 className="font-heading font-semibold text-sm md:text-lg">{title}</h3>
      </div>
    </Link>
  );
}

function Home() {
  const location = useLocation();
  const best = useFetch("/products/best-sellers");
  const all = useFetch("/products");
  const reviews = useFetch("/reviews/latest");

  const newArrivals = all.data ? all.data.slice(0, 4) : null;

  useEffect(() => {
    if (!location.hash) return;
    const timer = setTimeout(() => {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
    return () => clearTimeout(timer);
  }, [location.key, location.hash]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-maroon via-[#5a1429] to-[#2b0a14] text-cream">
        {HERO_IMAGE && (
          <img
            src={HERO_IMAGE}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-40"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        )}
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-28 text-center animate-fade-up">
          <p className="text-gold uppercase tracking-widest text-sm mb-3">
            Sanjan Saree Collection
          </p>
          <h1 className="font-heading text-4xl md:text-6xl font-bold leading-tight">
            Discover the Elegance of Every Saree
          </h1>
          <p className="mt-4 text-lg md:text-xl text-cream/90 max-w-2xl mx-auto">
            Celebrate Every Occasion with Our Beautiful Saree Collection.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/products"
              className="bg-gold text-maroon font-semibold px-8 py-3 rounded hover:bg-cream transition"
            >
              Shop Now
            </Link>
            <Link
              to="/#categories"
              className="border border-cream text-cream px-8 py-3 rounded hover:bg-white/10 transition"
            >
              Explore Collection
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="scroll-mt-32 max-w-6xl mx-auto px-4 py-12">
        <SectionTitle title="Shop by Categories" subtitle="Find the saree that suits you" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {CATEGORIES.map((c, i) => (
            <ImageTile key={c.name} image={c.image} title={c.name} to={c.to} index={i} />
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section id="best-sellers" className="scroll-mt-32 bg-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <SectionTitle title="Best Selling Sarees" subtitle="Most loved by our customers" />
          {best.error && (
            <p className="text-center text-red-600">Sarees load nahi ho payi.</p>
          )}
          {!best.error && best.data === null && <p className="text-center">Loading...</p>}
          {best.data && best.data.length === 0 && (
            <p className="text-center">Abhi koi saree available nahi hai.</p>
          )}
          {best.data && best.data.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {best.data.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section id="new-arrivals" className="scroll-mt-32 max-w-6xl mx-auto px-4 py-12">
        <SectionTitle title="New Arrivals" subtitle="Freshly added to our collection" />
        {all.error && <p className="text-center text-red-600">Sarees load nahi ho payi.</p>}
        {!all.error && newArrivals === null && <p className="text-center">Loading...</p>}
        {newArrivals && newArrivals.length === 0 && (
          <p className="text-center">Abhi koi saree available nahi hai.</p>
        )}
        {newArrivals && newArrivals.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {newArrivals.map((p) => (
              <div key={p._id} className="bg-white rounded-lg shadow overflow-hidden">
                <div className="relative h-48 md:h-60 bg-blush">
                  {p.images?.[0] && (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  )}
                  <span className="absolute top-2 left-2 bg-gold text-maroon text-xs font-bold px-2 py-1 rounded">
                    NEW ARRIVAL
                  </span>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-maroon">{p.name}</h3>
                  <p className="text-lg font-bold text-gold">₹{p.price}</p>
                  <Link
                    to={`/products?fabric=${encodeURIComponent(p.fabric)}`}
                    className="mt-2 block text-center border border-maroon text-maroon py-1 rounded text-sm hover:bg-blush"
                  >
                    View Collection
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Featured Collections */}
      <section className="bg-blush py-12">
        <div className="max-w-6xl mx-auto px-4">
          <SectionTitle title="Featured Collections" subtitle="Curated for every celebration" />
          <div className="grid md:grid-cols-2 gap-5">
            {COLLECTIONS.map((c, i) => (
              <div key={c.title} className="relative">
                <ImageTile image={c.image} title={c.title} to={c.to} index={i} tall />
                <Link
                  to={c.to}
                  className="absolute bottom-3 right-3 bg-gold text-maroon text-sm font-semibold px-4 py-1 rounded hover:bg-cream"
                >
                  Explore Now
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <SectionTitle title="Why Choose Us?" subtitle="Shopping made simple and trustworthy" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white rounded-lg shadow p-5 text-center">
              <div className="text-4xl mb-2">{f.icon}</div>
              <h3 className="font-semibold text-maroon">{f.title}</h3>
              <p className="mt-1 text-sm text-gray-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <SectionTitle title="What Our Customers Say" subtitle="Real reviews from real customers" />
          {reviews.error && (
            <p className="text-center text-red-600">Reviews load nahi ho paye.</p>
          )}
          {!reviews.error && reviews.data === null && <p className="text-center">Loading...</p>}
          {reviews.data && reviews.data.length === 0 && (
            <p className="text-center text-gray-600">
              Abhi tak koi review nahi aaya hai. Koi saree kharid kar pehla review likhiye.
            </p>
          )}
          {reviews.data && reviews.data.length > 0 && (
            <div className="grid md:grid-cols-3 gap-4">
              {reviews.data.map((r) => (
                <div key={r._id} className="bg-cream rounded-lg shadow p-5">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-maroon text-cream flex items-center justify-center font-bold">
                      {r.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-maroon">{r.name}</p>
                      <StarRating rating={r.rating} count={0} />
                    </div>
                  </div>
                  <p className="mt-3 text-gray-700">{r.comment}</p>
                  {r.product?.name && (
                    <p className="mt-2 text-xs text-gray-500">on {r.product.name}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;