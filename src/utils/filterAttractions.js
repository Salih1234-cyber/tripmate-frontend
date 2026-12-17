export function filterAttractions(items = [], query = "", filters = {}) {
  const q = query.trim().toLowerCase();
  const { city = "", category = "", minRating = 0, maxPrice = "", sortBy = "popular" } = filters;

  const filtered = items.filter((item) => {
    const matchesQuery =
      !q ||
      item.name?.toLowerCase().includes(q) ||
      item.city?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q);

    const matchesCity = !city || item.city === city;
    const matchesCategory = !category || item.category === category;
    const matchesRating = (item.avgRating || 0) >= Number(minRating || 0);
    const matchesPrice =
      maxPrice === "" || maxPrice == null || (item.ticketPrice ?? 0) <= Number(maxPrice);

    return matchesQuery && matchesCity && matchesCategory && matchesRating && matchesPrice;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === "rating") return (b.avgRating || 0) - (a.avgRating || 0);
    if (sortBy === "priceAsc") return (a.ticketPrice ?? 0) - (b.ticketPrice ?? 0);
    // Varsayılan: popülerlik (puan ve yorum sayısına göre)
    const scoreA = (a.avgRating || 0) * Math.log10((a.reviewCount || 1) + 1);
    const scoreB = (b.avgRating || 0) * Math.log10((b.reviewCount || 1) + 1);
    return scoreB - scoreA;
  });
}