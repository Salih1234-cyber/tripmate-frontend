export default function DayTabs({ days = [], activeDay, onSelectDay }) {
  return (
    <div className="day-tabs" role="tablist">
      {days.map((d) => (
        <button
          key={d.dayNumber}
          type="button"
          role="tab"
          aria-selected={activeDay === d.dayNumber}
          className={activeDay === d.dayNumber ? "active" : ""}
          onClick={() => onSelectDay(d.dayNumber)}
        >
          Day {d.dayNumber}
        </button>
      ))}
    </div>
  );
}