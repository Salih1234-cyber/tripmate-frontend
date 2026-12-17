const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80";

export default function TripCard({ trip, onUseTrip }) {
  const totalDays = trip.days?.length || 0;
  const totalStops = (trip.days || []).reduce((sum, d) => sum + (d.stops?.length || 0), 0);
  const estimatedBudget = (trip.days || []).reduce(
    (sum, d) =>
      sum +
      (d.stops || []).reduce(
        (s, stop) => s + Number(stop.ticketPrice ?? stop.attraction?.ticketPrice ?? 0),
        0
      ),
    0
  );

  return (
    <article className="card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <img
        src={trip.coverImage || FALLBACK_IMAGE}
        alt={trip.title}
        onError={(e) => {
          e.currentTarget.src = FALLBACK_IMAGE;
        }}
        style={{
          width: "100%",
          height: "170px",
          objectFit: "cover",
          display: "block",
        }}
      />

      <div
        className="card__body"
        style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}
      >
        <div>
          <h3>{trip.title}</h3>
          <p className="muted">
            {trip.city} · {totalDays} {totalDays === 1 ? "day" : "days"} · {totalStops} stops
          </p>
          {trip.description && (
            <p style={{ fontSize: "0.92rem", margin: "8px 0" }}>{trip.description}</p>
          )}
        </div>

        <div>
          <p style={{ marginBottom: "10px" }}>
            <strong>Estimated budget:</strong> ${estimatedBudget}
          </p>
          <button
            type="button"
            className="btn"
            style={{ width: "100%" }}
            onClick={() => onUseTrip?.(trip)}
          >
            Use in Trip Planner
          </button>
        </div>
      </div>
    </article>
  );
}