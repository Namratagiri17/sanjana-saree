import { Link } from "react-router-dom";

const occasions = [
  { key: "wedding", label: "Wedding", desc: "Bridal aur shaadi ki sarees" },
  { key: "festival", label: "Festival", desc: "Tyohaar ke liye rangeen sarees" },
  { key: "office", label: "Office", desc: "Roz pehenne ke liye halki sarees" },
  { key: "party", label: "Party", desc: "Stylish party wear sarees" },
];

function Home() {
  return (
    <div>
      <section className="bg-blush text-center py-16 px-6">
        <h1 className="text-4xl md:text-5xl font-bold text-maroon">
          Sanjana Saree Collection
        </h1>
        <p className="mt-4 text-lg text-gray-700">
          Beautiful sarees for every occasion.
        </p>
        <Link
          to="/products"
          className="inline-block mt-6 bg-maroon text-cream px-8 py-3 rounded hover:bg-gold"
        >
          Shop Now
        </Link>
      </section>

      <section className="max-w-6xl mx-auto p-6 mt-6">
        <h2 className="text-2xl font-bold text-maroon mb-6 text-center">
          Shop by Occasion
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {occasions.map((o) => (
            <Link
              key={o.key}
              to={`/products?occasion=${o.key}`}
              className="bg-white rounded-lg shadow hover:shadow-lg transition p-6 text-center"
            >
              <h3 className="text-xl font-semibold text-maroon">{o.label}</h3>
              <p className="mt-2 text-sm text-gray-600">{o.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;