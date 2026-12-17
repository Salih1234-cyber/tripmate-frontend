import { useEffect, useMemo, useState } from "react";
import * as mockAttractionsModule from "../data/mockAttractions.js";
import { saveTripPlan } from "../api/trips.js";

const ATTRACTIONS =
  mockAttractionsModule.mockAttractions ||
  mockAttractionsModule.MOCK_ATTRACTIONS ||
  [];

const STORAGE_KEY = "tripmate_planner_draft";

function createDefaultPlan() {
  return {
    title: "My Custom Trip",
    city: "Istanbul",
    isPublic: false,
    days: [
      {
        dayNumber: 1,
        stops: [
          {
            attractionName: "Hagia Sophia Grand Mosque",
            time: "09:30",
            note: "Morning visit",
            ticketPrice: 25,
          },
        ],
      },
      {
        dayNumber: 2,
        stops: [],
      },
    ],
  };
}

function normalizeLoadedDraft(raw) {
  if (!raw || typeof raw !== "object") return createDefaultPlan();
  const baseDays =
    Array.isArray(raw.days) && raw.days.length > 0
      ? raw.days.map((d, idx) => ({
          dayNumber: d.dayNumber ?? idx + 1,
          stops: Array.isArray(d.stops)
            ? d.stops.map((s) => ({
                attractionName:
                  s.attractionName || s.attraction?.name || s.name || "Untitled Stop",
                time: s.time || "10:00",
                note: s.note || "",
                ticketPrice: Number(s.ticketPrice ?? s.attraction?.ticketPrice ?? 0) || 0,
              }))
            : [],
        }))
      : createDefaultPlan().days;

  return {
    _id: raw._id,
    title: raw.title || "Untitled Trip",
    city: raw.city || "Istanbul",
    isPublic: Boolean(raw.isPublic),
    days: baseDays,
  };
}

export default function Planner() {
  const [plan, setPlan] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? normalizeLoadedDraft(JSON.parse(saved)) : createDefaultPlan();
    } catch {
      return createDefaultPlan();
    }
  });

  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [selectedAttractionId, setSelectedAttractionId] = useState(
    ATTRACTIONS[0]?._id || ""
  );
  const [stopName, setStopName] = useState("");
  const [stopTime, setStopTime] = useState("11:00");
  const [stopNote, setStopNote] = useState("");
  const [ticketPrice, setTicketPrice] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // Ignore storage quota errors
    }
  }, [plan]);

  const activeDay = plan.days[selectedDayIdx] || plan.days[0];

  const stats = useMemo(() => {
    const totalStops = plan.days.reduce((sum, d) => sum + d.stops.length, 0);
    const totalBudget = plan.days.reduce(
      (sum, d) =>
        sum + d.stops.reduce((sSum, stop) => sSum + (Number(stop.ticketPrice) || 0), 0),
      0
    );
    return { totalDays: plan.days.length, totalStops, totalBudget };
  }, [plan.days]);

  const handleSelectPresetAttraction = (id) => {
    setSelectedAttractionId(id);
    const found = ATTRACTIONS.find((a) => a._id === id);
    if (found) {
      setStopName(found.name);
      setTicketPrice(Number(found.ticketPrice) || 0);
    }
  };

  const handleAddStop = (e) => {
    e.preventDefault();
    const finalName = stopName.trim();
    if (!finalName || !activeDay) return;

    const newStop = {
      attractionName: finalName,
      time: stopTime || "10:00",
      note: stopNote.trim(),
      ticketPrice: Math.max(0, Number(ticketPrice) || 0),
    };

    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((day, idx) =>
        idx === selectedDayIdx ? { ...day, stops: [...day.stops, newStop] } : day
      ),
    }));

    setStopName("");
    setStopNote("");
    setStatusMessage(`Added "${finalName}" to Day ${activeDay.dayNumber}.`);
  };

  const handleRemoveStop = (stopIdx) => {
    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((day, idx) =>
        idx === selectedDayIdx
          ? { ...day, stops: day.stops.filter((_, i) => i !== stopIdx) }
          : day
      ),
    }));
  };

  const handleAddDay = () => {
    setPlan((prev) => {
      const nextDayNumber = prev.days.length + 1;
      const updated = [
        ...prev.days,
        { dayNumber: nextDayNumber, stops: [] },
      ];
      setSelectedDayIdx(updated.length - 1);
      return { ...prev, days: updated };
    });
  };

  const handleRemoveDay = (dayIdx) => {
    if (plan.days.length <= 1) return;
    setPlan((prev) => {
      const filtered = prev.days
        .filter((_, idx) => idx !== dayIdx)
        .map((d, idx) => ({ ...d, dayNumber: idx + 1 }));
      setSelectedDayIdx((curr) => Math.max(0, Math.min(curr, filtered.length - 1)));
      return { ...prev, days: filtered };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage("");
    try {
      const saved = await saveTripPlan(plan);
      setPlan((prev) => ({ ...prev, _id: saved._id || prev._id }));
      setStatusMessage("Trip plan saved locally.");
    } catch {
      setStatusMessage("Saved to browser storage (offline mode).");
    } finally {
      setSaving(false);
    }
  };

  const handleResetPlan = () => {
    const fresh = createDefaultPlan();
    setPlan(fresh);
    setSelectedDayIdx(0);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setStatusMessage("Started a fresh trip plan.");
  };

  return (
    <section className="container" style={{ paddingBlock: "24px" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <div>
          <h1 style={{ marginBottom: "4px" }}>Trip Planner</h1>
          <p className="muted">
            {stats.totalDays} days · {stats.totalStops} stops · Estimated budget:{" "}
            <strong>${stats.totalBudget}</strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button type="button" className="btn" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Plan"}
          </button>
          <button type="button" className="btn btn--outline" onClick={handleAddDay}>
            + Add Day
          </button>
          <button type="button" className="btn btn--outline" onClick={handleResetPlan}>
            Reset
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className="card"
          style={{ padding: "10px 14px", marginBottom: "16px", background: "#eef6f5" }}
        >
          {statusMessage}
        </div>
      )}

      {/* Trip Title & City */}
      <div
        className="card"
        style={{
          padding: "16px",
          marginBottom: "20px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "12px",
        }}
      >
        <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span>Trip Title</span>
          <input
            type="text"
            value={plan.title}
            onChange={(e) => setPlan((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g. 3 Days in Istanbul"
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span>Main City</span>
          <input
            type="text"
            value={plan.city}
            onChange={(e) => setPlan((prev) => ({ ...prev, city: e.target.value }))}
            placeholder="e.g. Istanbul"
          />
        </label>
      </div>

      {/* Day Tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        {plan.days.map((day, idx) => (
          <div key={day.dayNumber} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <button
              type="button"
              className={idx === selectedDayIdx ? "btn" : "btn btn--outline"}
              onClick={() => setSelectedDayIdx(idx)}
            >
              Day {day.dayNumber} ({day.stops.length})
            </button>
            {plan.days.length > 1 && (
              <button
                type="button"
                className="btn btn--outline"
                title={`Remove Day ${day.dayNumber}`}
                onClick={() => handleRemoveDay(idx)}
                style={{ paddingInline: "8px" }}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
          alignItems: "start",
        }}
      >
        {/* Stops for Selected Day */}
        <div className="card" style={{ padding: "16px" }}>
          <h2 style={{ marginBottom: "12px" }}>Day {activeDay?.dayNumber} Schedule</h2>

          {!activeDay?.stops?.length ? (
            <p className="muted">No stops added for this day yet. Use the form beside to add one.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {activeDay.stops.map((stop, idx) => (
                <div
                  key={`${stop.attractionName}-${idx}`}
                  style={{
                    border: "1px solid #d9e1e2",
                    borderRadius: "8px",
                    padding: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "12px",
                  }}
                >
                  <div>
                    <strong>
                      {stop.time} — {stop.attractionName}
                    </strong>
                    <div className="muted" style={{ fontSize: "0.9rem", marginTop: "4px" }}>
                      Ticket: ${Number(stop.ticketPrice) || 0}
                      {stop.note ? ` · ${stop.note}` : ""}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => handleRemoveStop(idx)}
                    style={{ padding: "4px 10px" }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Stop Form */}
        <form onSubmit={handleAddStop} className="card" style={{ padding: "16px" }}>
          <h2 style={{ marginBottom: "12px" }}>Add Stop to Day {activeDay?.dayNumber}</h2>

          {ATTRACTIONS.length > 0 && (
            <label style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px" }}>
              <span>Quick Pick from Attractions</span>
              <select
                value={selectedAttractionId}
                onChange={(e) => handleSelectPresetAttraction(e.target.value)}
              >
                {ATTRACTIONS.map((attr) => (
                  <option key={attr._id} value={attr._id}>
                    {attr.name} ({attr.city}) — ${attr.ticketPrice ?? 0}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px" }}>
            <span>Stop / Attraction Name</span>
            <input
              type="text"
              value={stopName}
              onChange={(e) => setStopName(e.target.value)}
              placeholder="e.g. Galata Tower"
              required
            />
          </label>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span>Time</span>
              <input
                type="time"
                value={stopTime}
                onChange={(e) => setStopTime(e.target.value)}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span>Ticket Price ($)</span>
              <input
                type="number"
                min="0"
                step="1"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
              />
            </label>
          </div>

          <label style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "14px" }}>
            <span>Note (Optional)</span>
            <input
              type="text"
              value={stopNote}
              onChange={(e) => setStopNote(e.target.value)}
              placeholder="e.g. Buy skip-the-line ticket"
            />
          </label>

          <button type="submit" className="btn" style={{ width: "100%" }}>
            Add Stop
          </button>
        </form>
      </div>
    </section>
  );
}