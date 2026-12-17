import api from "./client.js";
import * as mockData from "../data/mockAttractions.js";

const mockAttractions =
  mockData.mockAttractions ||
  mockData.MOCK_ATTRACTIONS ||
  mockData.ATTRACTIONS ||
  mockData.attractions ||
  (Array.isArray(mockData.default) ? mockData.default : []);

const mockReviews =
  mockData.mockReviews ||
  mockData.MOCK_REVIEWS ||
  mockData.REVIEWS ||
  mockData.reviews ||
  [];

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

/**
 * params: { search, city, category, minRating, maxPrice, sort }
 * Expected backend: GET /api/attractions?search=&city=&category=&minRating=&sort=
 * Response: array of attractions
 */
export async function getAttractions(params = {}) {
  if (!USE_MOCK) {
    const { data } = await api.get("/attractions", { params });
    return data;
  }
  await wait();
  const {
    search = "",
    city = "",
    category = "",
    minRating = 0,
    maxPrice = "",
    sort = "popular",
  } = params;

  let list = mockAttractions.filter((a) => {
    const matchesSearch = !search || a.name?.toLowerCase().includes(search.toLowerCase());
    const matchesCity = !city || a.city === city;
    const matchesCategory = !category || a.category === category;
    const matchesRating = (a.avgRating || 0) >= Number(minRating || 0);
    const matchesPrice =
      maxPrice === "" || maxPrice == null || (a.ticketPrice ?? 0) <= Number(maxPrice);
    return matchesSearch && matchesCity && matchesCategory && matchesRating && matchesPrice;
  });

  if (sort === "popular") list = [...list].sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
  if (sort === "rating") list = [...list].sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
  if (sort === "price") list = [...list].sort((a, b) => (a.ticketPrice ?? 0) - (b.ticketPrice ?? 0));
  return list;
}

export async function getAttraction(id) {
  if (!USE_MOCK) {
    const { data } = await api.get(`/attractions/${id}`);
    return data;
  }
  await wait();
  const found = mockAttractions.find((a) => String(a._id) === String(id) || String(a.id) === String(id));
  if (!found) throw new Error("Attraction not found");
  return found;
}

export async function getReviews(attractionId) {
  if (!USE_MOCK) {
    const { data } = await api.get("/reviews", { params: { attraction: attractionId } });
    return data;
  }
  await wait();
  return mockReviews.filter((r) => String(r.attraction) === String(attractionId));
}

export async function postReview(review) {
  // review: { attraction, rating, comment }
  if (!USE_MOCK) {
    const { data } = await api.post("/reviews", review);
    return data;
  }
  await wait();
  return {
    _id: String(Date.now()),
    user: { name: "You" },
    createdAt: new Date().toISOString(),
    ...review,
  };
}