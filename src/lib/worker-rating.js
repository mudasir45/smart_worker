/**
 * Overall rating for UI and sorting display:
 * - If the worker has stored reviews with ratings, use the **average** of those (DB-backed stats).
 * - Otherwise use the persisted aggregate `rating` field on the worker document.
 */
export function getDisplayRating(workerLike) {
  const reviews = Array.isArray(workerLike.reviews) ? workerLike.reviews : [];
  const nums = reviews
    .map((r) => (r && typeof r.rating === "number" ? r.rating : null))
    .filter((n) => n != null && !Number.isNaN(n) && n >= 0 && n <= 5);

  if (nums.length > 0) {
    const sum = nums.reduce((a, b) => a + b, 0);
    return {
      value: sum / nums.length,
      reviewCount: nums.length,
      source: "reviews",
    };
  }

  const r = Number(workerLike.rating);
  return {
    value: Number.isFinite(r) ? r : 0,
    reviewCount: 0,
    source: "aggregate",
  };
}

export function roundRatingOneDecimal(value) {
  return Math.round(Number(value) * 10) / 10;
}
