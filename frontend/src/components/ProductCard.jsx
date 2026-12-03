import { Link } from "react-router-dom";

function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product._id}`}
      className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden block"
    >
      <div className="h-64 bg-blush flex items-center justify-center">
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

      <div className="p-4">
        <h3 className="font-semibold text-lg text-maroon">{product.name}</h3>
        <p className="text-sm text-gray-600">
          {product.fabric} • {product.color}
        </p>
        <p className="mt-2 text-xl font-bold text-gold">₹{product.price}</p>
      </div>
    </Link>
  );
}

export default ProductCard;