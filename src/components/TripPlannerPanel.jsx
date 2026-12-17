import { useState } from "react";
import DayTabs from "./DayTabs";

export default function TripPlannerPanel({ trip, onChangeTrip }) {
  const [activeDay, setActiveDay] = useState(trip?.days?.[0]?.dayNumber || 1);

  if (!trip) return null;

  const currentDayObj = trip.days.find((d) => d.dayNumber === activeDay) || trip.days[0];
  const stops = currentDayObj?.stops || [];

  const updateStops = (nextStops) => {
    const nextDays = trip.days.map((d) =>
      d.dayNumber === currentDayObj.dayNumber ? { ...d, stops: nextStops } : d
    );
    onChangeTrip({ ...trip, days: nextDays });
  };

  const moveStop = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= stops.length) return;
    const copy = [...stops];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    updateStops(copy);
  };

  const removeStop = (index) => {
    updateStops(stops.filter((_, i) => i !== index));
  };

  // Tüm günlerdeki durakların bilet ücretleri toplamı
  const estimatedBudget = trip.days.reduce((total, day) => {
    const daySum = (day.stops || []).reduce((s, stop) => {
      const price = stop.attraction?.ticketPrice ?? stop.ticketPrice ?? 0;
      return s + Number(price);
    }, 0);
    return total + daySum;
  }, 0);

  return (
    <div className="trip-planner">
      <h2>Trip: {trip.title}</h2>

      <DayTabs days={trip.days} activeDay={currentDayObj.dayNumber} onSelectDay={setActiveDay} />

      <div className="stops-list">
        {stops.length === 0 && <p>No stops planned for Day {currentDayObj.dayNumber}.</p>}

        {stops.map((stop, idx) => {
          const title = stop.attraction?.name || stop.name || "Attraction";
          const price = stop.attraction?.ticketPrice ?? stop.ticketPrice ?? 0;

          return (
            <div key={`${stop.attraction?._id || stop.attraction || idx}-${idx}`} className="stop-item">
              <div>
                <strong>{title}</strong>
                <span> · {stop.time || "Flexible"} · ${price}</span>
                {stop.note && <p>{stop.note}</p>}
              </div>

              <div className="stop-actions">
                <button type="button" disabled={idx === 0} onClick={() => moveStop(idx, -1)}>
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === stops.length - 1}
                  onClick={() => moveStop(idx, 1)}
                >
                  ↓
                </button>
                <button type="button" onClick={() => removeStop(idx)}>
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="budget-summary">
        <strong>Estimated budget: ${estimatedBudget}</strong>
      </div>
    </div>
  );
}