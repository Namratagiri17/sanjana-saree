function StarRating({ rating = 0, count = 0 }) {
  const filled = Math.round(rating);

  return (
    <div className="flex items-center gap-1 text-sm">
      <span className="text-gold">
        {"★".repeat(filled)}
        <span className="text-gray-300">{"★".repeat(5 - filled)}</span>
      </span>
      <span className="text-xs text-gray-500">
        {count > 0 ? `${rating} (${count})` : "No reviews yet"}
      </span>
    </div>
  );
}

export default StarRating;