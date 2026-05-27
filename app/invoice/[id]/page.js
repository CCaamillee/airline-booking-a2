"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function InvoicePage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadBooking() {
      try {
        const res = await fetch(`/api/bookings/${id}`);
        const data = await res.json();
        if (!res.ok) {
          setMessage(data.error || "Invoice not found.");
        } else {
          setBooking(data);
        }
      } catch (error) {
        setMessage("Could not load invoice.");
      }
    }
    loadBooking();
  }, [id]);

  if (message) return <div className="container"><div className="notice error">{message}</div></div>;
  if (!booking) return <div className="container"><div className="card">Loading invoice...</div></div>;

  const s = booking.scheduleId;

  return (
    <div className="container">
      <h1 className="section-title">Booking invoice</h1>
      <div className="card">
        <div className="notice success">Booking confirmed. Your booking reference is <strong>{booking.bookingReference}</strong>.</div>
        <div className="invoice-row"><strong>Status</strong><span>{booking.status}</span></div>
        <div className="invoice-row"><strong>Passenger</strong><span>{booking.passenger.title} {booking.passenger.firstName} {booking.passenger.lastName}</span></div>
        <div className="invoice-row"><strong>Email</strong><span>{booking.passenger.email}</span></div>
        <div className="invoice-row"><strong>Flight number</strong><span>{s.flightNumber}</span></div>
        <div className="invoice-row"><strong>Route</strong><span>{s.originCode} {s.originName} → {s.destinationCode} {s.destinationName}</span></div>
        <div className="invoice-row"><strong>Aircraft</strong><span>{s.aircraft}</span></div>
        <div className="invoice-row"><strong>Departure</strong><span>{s.departureLocal} {s.departureTimezone}</span></div>
        <div className="invoice-row"><strong>Arrival</strong><span>{s.arrivalLocal} {s.arrivalTimezone}</span></div>
        <div className="invoice-row"><strong>Total price</strong><span>${booking.pricePaid} {booking.currency}</span></div>
        <div className="button-row">
          <a className="btn" href="/search">Book another flight</a>
          <a className="btn secondary" href="/my-bookings">Manage bookings</a>
        </div>
      </div>
    </div>
  );
}
