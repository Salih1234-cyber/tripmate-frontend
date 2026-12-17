import api from "./client.js";
import * as mockTripsModule from "../data/mockTrips.js";

const MOCK_TRIPS =
  mockTripsModule.MOCK_TRIPS ||
  mockTripsModule.mockTrips ||
  (Array.isArray(mockTripsModule.default) ? mockTripsModule.default : []);

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
const wait = (ms = 200) => new Promise((r) => setTimeout(r, ms));

export async function getCuratedTrips(params = {}) {
  if (!USE_MOCK) {
    const { data } = await api.get("/trips", { params: { curated: true, ...params } });
    return data;
  }
  await wait();
  const { city = "" } = params;
  return MOCK_TRIPS.filter((t) => !city || t.city === city);
}

export async function saveTripPlan(tripData) {
  if (!USE_MOCK) {
    if (tripData._id && !String(tripData._id).startsWith("trip-") && !String(tripData._id).startsWith("draft-")) {
      const { data } = await api.put(`/trips/${tripData._id}`, tripData);
      return data;
    }
    const { data } = await api.post("/trips", tripData);
    return data;
  }
  await wait();
  const saved = {
    ...tripData,
    _id: tripData._id || `draft-${Date.now()}`,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem("tripmate_planner_draft", JSON.stringify(saved));
  return saved;
}