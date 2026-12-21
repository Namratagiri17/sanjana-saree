import { Link } from "react-router-dom";
import { STORE, ABOUT_TEXT } from "../data/storeInfo";

function About() {
  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6">
      <h1 className="font-heading text-3xl font-bold text-maroon mb-4">
        About Us
      </h1>

      <div className="bg-white p-6 rounded-lg shadow space-y-4 text-gray-700">
        <h2 className="font-heading text-xl font-semibold text-maroon">
          {STORE.name}
        </h2>
        {ABOUT_TEXT.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/products"
          className="bg-maroon text-cream px-6 py-2 rounded hover:bg-gold"
        >
          Shop Now
        </Link>
        <Link
          to="/contact"
          className="border border-maroon text-maroon px-6 py-2 rounded hover:bg-blush"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}

export default About;