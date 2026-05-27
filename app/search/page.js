"use client";

import { useState } from "react";

const AIRPORTS = [
  { code: "NZNE", name: "Dairy Flat" },
  { code: "YSSY", name: "Sydney" },
  { code: "NZRO", name: "Rotorua" },
  { code: "NZGB", name: "Claris / Great Barrier Island" },
  { code: "NZCI", name: "Tuuta / Chatham Islands" },
  { code: "NZTL", name: "Lake Tekapo" }
];

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function plusDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getDateOnly(localDateTime) {
  return localDateTime ? localDateTime.slice(0, 10) : "";
}

function formatTime(localDateTime) {
  if (!localDateTime) return "";
  return localDateTime.slice(11, 16);
}

function formatDateLabel(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-NZ", {
    weekday: "short",
    day: "2-digit",
    month: "short"
  });
}

export default function SearchPage() {
  const [orig, setOrig] = useState("NZNE");
  const [dest, setDest] = useState("YSSY");
  const [date1, setDate1] = useState(todayISO());
  const [date2, setDate2] = useState(plusDays(30));
  const [schedules, setSchedules] = useState([]);
  const [selectedDate, setSelectedDate] = useState("all");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function search(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setSchedules([]);
    setSelectedDate("all");

    try {
      const url = `/api/schedules?orig=${orig}&dest=${dest}&date1=${date1}&date2=${date2}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Search failed.");
      } else {
        setSchedules(data);
        if (data.length === 0) {
          setMessage("No scheduled flights found. Try a wider date range because some routes are infrequent.");
        }
      }
    } catch (error) {
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const availableDates = Array.from(
    new Set(schedules.map((s) => getDateOnly(s.departureLocal)))
  ).sort();

  const displayedSchedules =
    selectedDate === "all"
      ? schedules
      : schedules.filter((s) => getDateOnly(s.departureLocal) === selectedDate);

  return (
    <div className="container">
      <h1 className="section-title">Search scheduled flights</h1>

      <div className="card">
        <form className="form-grid" onSubmit={search}>
          <label>
            Origin
            <select value={orig} onChange={(e) => setOrig(e.target.value)}>
              {AIRPORTS.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.code} - {a.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Destination
            <select value={dest} onChange={(e) => setDest(e.target.value)}>
              {AIRPORTS.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.code} - {a.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            From date
            <input
                type="date"
                value={date1}
                min={todayISO()}
                onChange={(e) => {
                    setDate1(e.target.value);
                    if(e.target.value > date2) setDate2(e.target.value);
                }}
            />
          </label>

          <label>
            To date
            <input
                type="date"
                value={date2}
                min={date1}
                onChange={(e) => setDate2(e.target.value)}
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </div>

      {message && <div className="notice">{message}</div>}

      {schedules.length > 0 && (
        <div className="date-filter-card">
          <div className="date-filter-title">Available flight dates</div>
          <div className="date-filter-row">
            <button
              type="button"
              className={selectedDate === "all" ? "date-chip active" : "date-chip"}
              onClick={() => setSelectedDate("all")}
            >
              All
            </button>

            {availableDates.map((date) => (
              <button
                type="button"
                key={date}
                className={selectedDate === date ? "date-chip active" : "date-chip"}
                onClick={() => setSelectedDate(date)}
              >
                {formatDateLabel(date)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="results">
        {displayedSchedules.map((s) => {
          const flightDate = getDateOnly(s.departureLocal);

          return (
            <div className="flight-card enhanced-flight-card" key={s._id}>
              <div className="flight-main">
                <div className="airport-block">
                  <div className="airport-code">{s.originCode}</div>
                  <div className="airport-name">{s.originName}</div>
                  <div className="airport-time">{formatTime(s.departureLocal)}</div>
                  <div className="airport-label">Departure</div>
                  <div className="muted" style={{fonSize: "12px"}}>{s.departureTimezone}</div>
                </div>

                <div className="route-middle">
                  <div className="flight-date">{formatDateLabel(flightDate)}</div>
                  <div className="route-line">
                    <span className="dot"></span>
                    <span className="line"></span>
                    <span className="plane">✈</span>
                    <span className="line"></span>
                    <span className="dot"></span>
                  </div>
                  <div className="flight-number">{s.flightNumber}</div>
                </div>

                <div className="airport-block">
                  <div className="airport-code">{s.destinationCode}</div>
                  <div className="airport-name">{s.destinationName}</div>
                  <div className="airport-time">{formatTime(s.arrivalLocal)}</div>
                  <div className="airport-label">Arrival</div>
                  <div className="muted" style={{fonSize: "12px"}}>{s.departureTimezone}</div>
                </div>
              </div>

              <div className="flight-bottom">
                <div className="flight-meta">
                  <span className="badge">{s.aircraft}</span>
                  <span className={s.isFull ? "badge full" : "badge"}>
                    {s.seatsRemaining} seats left
                  </span>
                </div>

                <div className="booking-side">
                  <div className="price">${s.price} {s.currency}</div>
                  {s.isFull ? (
                    <button disabled>Full</button>
                  ) : (
                    <a className="btn" href={`/booking/${s._id}`}>
                      Book now
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}