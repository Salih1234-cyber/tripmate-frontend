import { CITIES, CATEGORIES } from "../data/mockAttractions.js";

// filters: { city, category, minRating, maxPrice, sort }
export default function FilterPanel({ filters = {}, onChange }) {
  const current = {
    city: filters.city ?? "",
    category: filters.category ?? "",
    minRating: filters.minRating ?? "0",
    maxPrice: filters.maxPrice ?? "",
    sort: filters.sort ?? "popular",
  };

  const set = (key) => (e) => {
    onChange?.({ ...current, [key]: e.target.value });
  };

  const resetFilters = () => {
    onChange?.({
      city: "",
      category: "",
      minRating: "0",
      maxPrice: "",
      sort: "popular",
    });
  };

  return (
    <div className="filters">
      <label>
        City
        <select value={current.city} onChange={set("city")}>
          <option value="">All cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label>
        Category
        <select value={current.category} onChange={set("category")}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label>
        Rating
        <select value={current.minRating} onChange={set("minRating")}>
          <option value="0">Any rating</option>
          <option value="4">4 stars and up</option>
          <option value="4.5">4.5 stars and up</option>
        </select>
      </label>

      <label>
        Max price
        <input
          type="number"
          min="0"
          placeholder="Any"
          value={current.maxPrice}
          onChange={set("maxPrice")}
        />
      </label>

      <label>
        Sort by
        <select value={current.sort} onChange={set("sort")}>
          <option value="popular">Most popular</option>
          <option value="rating">Highest rated</option>
          <option value="price">Lowest price</option>
        </select>
      </label>

      <button type="button" className="btn btn--ghost" onClick={resetFilters}>
        Reset
      </button>
    </div>
  );
}