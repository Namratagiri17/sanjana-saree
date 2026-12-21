import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import StarRating from "./StarRating";

function QuickViewModal({ product, onClose }) {
  const { addToCart } = useCart();
  const outOfStock = product.stock === 0;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-2 right-4 text-3xl text-gray-500 hover:text-maroon"
        >
          ×
        </button>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-blush rounded-lg h-72 overflow-hidden">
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

          <div>
            <h3 className="font-heading text-2xl font-bold text-maroon pr-6">
              {product.name}
            </h3>
            <div className="mt-1">
              <StarRating rating={product.avgRating} count={product.reviewCount} />
            </div>
            <p className="mt-2 text-2xl font-bold text-gold">₹{product.price}</p>
            <p className="mt-3 text-sm text-gray-700">{product.description}</p>
            <p className="mt-3 text-sm text-gray-600 capitalize">
              {product.fabric} • {product.color} • {product.occasion}
            </p>
            <p className="text-sm text-gray-600">
              {outOfStock ? "Out of stock" : `In stock (${product.stock})`}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  addToCart(product);
                  onClose();
                }}
                disabled={outOfStock}
                className="bg-maroon text-cream px-5 py-2 rounded hover:bg-gold disabled:opacity-50"
              >
                Add to Cart
              </button>
              <Link
                to={`/products/${product._id}`}
                onClick={onClose}
                className="border border-maroon text-maroon px-5 py-2 rounded hover:bg-blush"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickViewModal;