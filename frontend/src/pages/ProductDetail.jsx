import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api";
import { useCart } from "../context/CartContext";

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
      } catch {
        setError("Saree nahi mili.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) return <p className="p-8 text-center">Loading...</p>;
  if (error) return <p className="p-8 text-center text-red-600">{error}</p>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Link to="/products" className="text-maroon hover:underline">
        ← Back to sarees
      </Link>

      <div className="mt-4 grid md:grid-cols-2 gap-8">
        <div className="bg-blush rounded-lg h-96 flex items-center justify-center overflow-hidden">
          {product.images && product.images[0] && (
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

        <div>
          <h1 className="text-3xl font-bold text-maroon">
            {product.name}
          </h1>

          <p className="mt-2 text-2xl font-bold text-gold">
            ₹{product.price}
          </p>

          <p className="mt-4 text-gray-700">
            {product.description}
          </p>

          <div className="mt-4 space-y-1 text-gray-700">
            <p>Fabric: {product.fabric}</p>
            <p>Color: {product.color}</p>
            <p className="capitalize">
              Occasion: {product.occasion}
            </p>
            <p>
              {product.stock > 0
                ? `In stock (${product.stock})`
                : "Out of stock"}
            </p>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className="mt-6 bg-maroon text-cream px-6 py-2 rounded hover:bg-gold disabled:opacity-50"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;