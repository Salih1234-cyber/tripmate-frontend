import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import FilterPanel from "../components/FilterPanel.jsx";
import AttractionCard from "../components/AttractionCard.jsx";
import MapView from "../components/MapView.jsx";
import { getAttractions } from "../api/attractions.js";
import * as mockData from "../data/mockAttractions.js";
import { filterAttractions } from "../utils/filterAttractions.js";

const fallbackAttractions =
  mockData.MOCK_ATTRACTIONS ||
  mockData.ATTRACTIONS ||
  mockData.attractions ||
  (Array.isArray(mockData.default) ? mockData.default : []) ||
  [];

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const [attractions, setAttractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingMock, setUsingMock] = useState(false);

  // URL tek doğruluk kaynağıdır; Home'dan gelen bağlantılar ve filtreler korunur
  const filters = {
    search: params.get("search") || "",
    city: params.get("city") || "",
    category: params.get("category") || "",
    minRating: params.get("minRating") || "0",
    maxPrice: params.get("maxPrice") || "",
    sort: params.get("sort") || "popular",
  };

  const update = (next) => {
    const clean = {};
    Object.entries(next).forEach(([k, v]) => {
      if (v && v !== "0") clean[k] = v;
    });
    setParams(clean);
  };

  useEffect(() => {
    setLoading(true);
    getAttractions(filters)
      .then((data) => {
        setAttractions(Array.isArray(data) ? data : []);
        setUsingMock(false);
      })
      .catch(() => {
        const filteredFallback = filterAttractions(fallbackAttractions, filters.search, {
          ...filters,
          sortBy: filters.sort,
        });
        setAttractions(filteredFallback);
        setUsingMock(true);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const markers = attractions
    .filter((a) => a?.location?.lat != null && a?.location?.lng != null)
    .map((a) => ({
      id: a._id ?? a.id,
      name: a.name,
      lat: a.location.lat,
      lng: a.location.lng,
    }));

  return (
    <div className="container section">
      <h1>Explore</h1>
      <SearchBar
        key={filters.search}
        initialValue={filters.search}
        onSearch={(search) => update({ ...filters, search })}
        placeholder="Search by name..."
      />
      <FilterPanel filters={filters} onChange={(f) => update({ ...filters, ...f })} />

      {usingMock && (
        <p className="muted" style={{ marginTop: "8px" }}>
          Backend offline — showing sample attractions.
        </p>
      )}

      <div className="explore">
        <div className="explore__list">
          {loading && <p className="muted">Loading attractions...</p>}
          {!loading && attractions.length === 0 && (
            <p className="muted">No attractions match these filters. Try removing one.</p>
          )}
          <div className="grid grid--list">
            {attractions.map((a, idx) => (
              <AttractionCard key={a._id ?? a.id ?? idx} attraction={a} />
            ))}
          </div>
        </div>
        <div className="explore__map">
          <MapView markers={markers} height={480} />
        </div>
      </div>
    </div>
  );
}