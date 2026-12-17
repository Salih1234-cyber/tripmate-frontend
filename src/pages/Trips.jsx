import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TripCard from "../components/TripCard.jsx";
import { MOCK_TRIPS } from "../data/mockTrips.js";

export default function Trips() {
  const navigate = useNavigate();
  const [selectedCity, setSelectedCity] = useState("");

  const cities = [...new Set(MOCK_TRIPS.map((t) => t.city).filter(Boolean))];
  const visibleTrips = selectedCity
    ? MOCK_TRIPS.filter((t) => t.city === selectedCity)
    : MOCK_TRIPS;

  const handleUseTrip = (trip) => {
    const clonedTrip = {
      ...structuredClone(trip),
      _id: `copy-${Date.now()}`,
      isPublic: false,
      title: `${trip.title} (My Copy)`,
    };
    localStorage.setItem("tripmate_active_trip", JSON.stringify(clonedTrip));
    navigate("/planner");
  };

  return (
    <div className="container section">
      <h1>Curated trips</h1>

      <div style={{ marginBottom: "16px" }}>
        <label>
          Filter by city:{" "}
          <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid">
        {visibleTrips.map((trip) => (
          <TripCard key={trip._id} trip={trip} onUseTrip={handleUseTrip} />
        ))}
      </div>
    </div>
  );
}