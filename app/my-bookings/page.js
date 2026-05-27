"use client";

import { useState } from "react";

export default function MyBookingsPage() {
  const [email, setEmail] = useState("");
  const [ref, setRef] = useState("");
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function search(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setBookings([]);

    const params = new URLSearchParams();
    if (email) params.set("email", email);
    if (ref) params.set("ref", ref);

    try {
      const res = await fetch(`/api/bookings?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Search failed.");
      } else {
        setBookings(data);
        if (data.length === 0) setMessage("No bookings found.");
      }
    } catch (error) {
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function cancelBooking(id) {
    if (!confirm("Cancel this booking?")) return;
    const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    if (res.ok) {
      setBookings((prev) => prev.map((b) => b._id === id ? { ...b, status: "cancelled" } : b));
    } else {
      setMessage("Could not cancel booking.");
    }
  }

  return (
    <div className="container">
      <h1 className="section-title">My bookings</h1>
      <div className="card">
        <form className="form-grid" onSubmit={search}>
          <label>Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="passenger@example.com" />
          </label>
          <label>Booking reference
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="DF-ABC123" />
          </label>
          <button type="submit" disabled={loading}>{loading ? "Searching..." : "Search bookings"}</button>
        </form>
      </div>

      {message && <div className="notice">{message}</div>}

      <div className="results">
        {bookings.map((b) => {
          const s = b.scheduleId;
          return (
            <div className="flight-card" key={b._id}>
              <div>
                <h2>{b.bookingReference}</h2>
                <p>{b.passenger.firstName} {b.passenger.lastName} · {s.flightNumber} · {s.originCode} → {s.destinationCode}</p>
                <div className="flight-meta">
                  <span className="badge">{b.status}</span>
                  <span className="badge">Depart: {s.departureLocal} {s.departureTimezone}</span>
                  <span className="badge">Arrive:  {s.arrivalLocal} {s.arrivalTimezone}</span>
                  <span className="badge">${b.pricePaid} {b.currency}</span>
                </div>
              </div>
              <div className="button-row">
                <a className="btn secondary" href={`/invoice/${b._id}`}>View invoice</a>
                {b.status === "confirmed" && <button className="danger" onClick={() => cancelBooking(b._id)}>Cancel</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
