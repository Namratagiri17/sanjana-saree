import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import RelatedSarees from "../components/RelatedSarees";

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [selected, setSelected] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReviews = async () => {
    try {
      const { data } = await API.get(`/reviews/${id}`);
      setReviews(data);
    } catch {
      setReviews([]);
    }
  };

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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected(0);
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewMessage("");
    try {
      await API.post(`/reviews/${id}`, { rating, comment });
      setComment("");
      setRating(5);
      setReviewMessage("Aapka review add ho gaya.");
      loadReviews();
    } catch (err) {
      setReviewError(err.response?.data?.message || "Review nahi ja paya");
    }
  };

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  if (loading) return <p className="p-8 text-center">Loading...</p>;
  if (error) return <p className="p-8 text-center text-red-600">{error}</p>;

  const images = product.images || [];
  // Chuni hui photo ka color. Save nahi hai to saree ka normal color
  const shownColor = product.imageColors?.[selected]?.trim() || product.color;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Link to="/products" className="text-maroon hover:underline">
        ← Back to sarees
      </Link>

      <div className="mt-4 grid md:grid-cols-2 gap-8">
        <div>
          <div className="bg-blush rounded-lg h-96 flex items-center justify-center overflow-hidden">
            {images[selected] && (
              <img
                src={images[selected]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((img, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelected(index)}
                  className={`h-20 w-20 rounded overflow-hidden border-2 ${
                    selected === index ? "border-maroon" : "border-transparent"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-bold text-maroon">{product.name}</h1>
          {averageRating && (
            <p className="mt-1 text-gold font-semibold">
              ★ {averageRating} ({reviews.length} reviews)
            </p>
          )}
          <p className="mt-2 text-2xl font-bold text-gold">₹{product.price}</p>
          <p className="mt-4 text-gray-700">{product.description}</p>

          <div className="mt-4 space-y-1 text-gray-700">
            <p>Fabric: {product.fabric}</p>
            <p>Color: {shownColor}</p>
            <p className="capitalize">Occasion: {product.occasion}</p>
            <p>
              {product.stock > 0 ? `In stock (${product.stock})` : "Out of stock"}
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
    <RelatedSarees key={product._id} product={product} />
      <div className="mt-10">
        <h2 className="text-2xl font-bold text-maroon mb-4">Reviews</h2>

        {user ? (
          <form
            onSubmit={handleReviewSubmit}
            className="bg-white p-4 rounded-lg shadow space-y-3 mb-6"
          >
            {reviewMessage && <p className="text-green-700">{reviewMessage}</p>}
            {reviewError && <p className="text-red-600">{reviewError}</p>}

            <label className="block">
              Rating:{" "}
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="border rounded px-2 py-1"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Average</option>
                <option value={2}>2 - Poor</option>
                <option value={1}>1 - Bad</option>
              </select>
            </label>

            <textarea
              placeholder="Apna review likho..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full border rounded px-3 py-2"
              rows="3"
              required
            />

            <button
              type="submit"
              className="bg-maroon text-cream px-5 py-2 rounded hover:bg-gold"
            >
              Submit Review
            </button>
          </form>
        ) : (
          <p className="mb-6">
            Review likhne ke liye{" "}
            <Link to="/login" className="text-maroon underline">
              login karo
            </Link>
            .
          </p>
        )}

        {reviews.length === 0 ? (
          <p>Abhi koi review nahi hai.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="bg-white p-4 rounded-lg shadow">
                <div className="flex justify-between">
                  <p className="font-semibold text-maroon">{r.name}</p>
                  <p className="text-gold">{"★".repeat(r.rating)}</p>
                </div>
                <p className="mt-1 text-gray-700">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;