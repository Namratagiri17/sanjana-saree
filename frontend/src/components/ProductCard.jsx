import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import StarRating from "./StarRating";
import QuickViewModal from "./QuickViewModal";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [quickView, setQuickView] = useState(false);
  const [added, setAdded] = useState(false);

  const wished = isWishlisted(product._id);
  const outOfStock = product.stock === 0;
  const hasDiscount = product.originalPrice > product.price;
  const discount = hasDiscount
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : 0;

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden flex flex-col">
      <div className="relative">
        <Link to={`/products/${product._id}`} className="block h-48 md:h-64 bg-blush">
          {product.images?.[0] && (
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover hover:scale-105 transition duration-300"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          )}
        </Link>

        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-maroon text-cream text-xs font-semibold px-2 py-1 rounded">
            {discount}% OFF
          </span>
        )}

        <button
          onClick={() => toggleWishlist(product)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-2 right-2 h-9 w-9 rounded-full bg-white shadow flex items-center justify-center text-xl ${
            wished ? "text-maroon" : "text-gray-400"
          }`}
        >
          {wished ? "♥" : "♡"}
        </button>
      </div>

      <div className="p-3 flex flex-col flex-1">
        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold text-maroon leading-snug hover:underline">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-gray-500">
          {product.fabric} • {product.color}
        </p>

        <div className="mt-1">
          <StarRating rating={product.avgRating} count={product.reviewCount} />
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-gold">₹{product.price}</span>
          {hasDiscount && (
            <span className="text-sm text-gray-400 line-through">
              ₹{product.originalPrice}
            </span>
          )}
        </div>

        <div className="mt-3 space-y-2 mt-auto pt-3">
          <button
            onClick={handleAdd}
            disabled={outOfStock}
            className="w-full bg-maroon text-cream py-2 rounded text-sm hover:bg-gold disabled:opacity-50"
          >
            {outOfStock ? "Out of stock" : added ? "Added ✓" : "Add to Cart"}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setQuickView(true)}
              className="border border-maroon text-maroon py-1 rounded text-sm hover:bg-blush"
            >
              Quick View
            </button>
            <Link
              to={`/products/${product._id}`}
              className="border border-maroon text-maroon py-1 rounded text-sm text-center hover:bg-blush"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>

      {quickView && (
        <QuickViewModal product={product} onClose={() => setQuickView(false)} />
      )}
    </div>
  );
}

export default ProductCard;