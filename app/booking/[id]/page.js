"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function BookingPage() {
  const { id } = useParams();
  const router = useRouter();
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ title: "Ms", firstName: "", lastName: "", email: "" });

  useEffect(() => {
    async function loadSchedule() {
      try {
        const res = await fetch(`/api/schedules/${id}`);
        const data = await res.json();
        if (!res.ok) {
          setMessage(data.error || "Scheduled flight not found.");
        } else {
          setSchedule(data);
        }
      } catch (error) {
        setMessage("Could not load flight details.");
      } finally {
        setLoading(false);
      }
    }
    loadSchedule();
  }, [id]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleId: id, ...form })
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Booking failed.");
      } else {
        router.push(`/invoice/${data.booking._id}`);
      }
    } catch (error) {
      setMessage("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="container"><div className="card">Loading...</div></div>;

  return (
    <div className="container">
      <h1 className="section-title">Make a booking</h1>
      {message && <div className="notice error">{message}</div>}
      {schedule && (
        <div className="booking-grid">
            <div className="card">
                <h2 style={{margin: "0 0 16px", color: "#102a43"}}>{schedule.flightNumber}</h2>
                <div style={{display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px"}}>
                    <div style={{textAlign: "center"}}>
                        <div style={{fontSize: "28px", fontWeight: 900, color: "#0f172a"}}>{schedule.originCode}</div>
                        <div style={{fontSize: "13px", color: "#64748b"}}>{schedule.originName}</div>
                    </div>
                    <div style={{flex: 1, textAlign: "center", color: "#94a3b8", fontSize: "20px"}}>✈</div>
                    <div style={{textAlign: "center"}}>
                        <div style={{fontSize: "28px", fontWeight: 900, color: "#0f172a"}}>{schedule.destinationCode}</div>
                        <div style={{fontSize: "13px", color: "#64748b"}}>{schedule.destinationName}</div>
                    </div>
                </div>

                <div className="invoice-row">
                    <span className="muted">Date</span>
                    <span style={{fontWeight: 700}}>{schedule.departureLocal.slice(0, 10)}</span>
                </div>

                <div className="invoice-row">
                    <span className="muted">Departure</span>
                    <span style={{fontWeight: 700}}>
                        {schedule.departureLocal.slice(11, 16)}
                        <span style={{fontSize: "12px", color: "#94a3b8", marginLeft: "6px"}}>{schedule.departureTimezone}</span>
                    </span>
                </div>

                <div className="invoice-row">
                    <span className="muted">Arrival</span>
                    <span style={{fontWeight: 700}}>
                        {schedule.arrivalLocal.slice(11, 16)}
                        <span style={{fontSize: "12px", color: "#94a3b8", marginLeft: "6px"}}>{schedule.arrivalTimezone}</span>
                    </span>
                </div>

                <div className="invoice-row">
                    <span className="muted">Aircraft</span>
                    <span style={{fontWeight: 700}}>{schedule.aircraft}</span>
                </div>

                <div className="invoice-row">
                    <span className="muted">Seats remaining</span>
                    <span style={{fontWeight: 700, color: schedule.seatsRemaining <= 1 ? "#b42318" : "#116329"}}>
                        {schedule.seatsRemaining}
                    </span>
                </div>

                <div style={{marginTop: "16px", paddingTop: "16px", borderTop: "2px solid #e4eaf2"}}>
                    <div style={{fontSize: "13px", color: "#64748b", marginBottom: "4px"}}>Price per seat</div>
                    <div className="price">$ {schedule.price} <span style={{fontSize: "16px", fontWeight: 400}}>{schedule.currency}</span></div>
                </div>
            </div>
          <form className="card" onSubmit={submit}>
            <label>Title
              <select value={form.title} onChange={(e) => updateField("title", e.target.value)}>
                <option>Ms</option><option>Mr</option><option>Mrs</option><option>Miss</option>
              </select>
            </label>
            <br />
            <label>First name
              <input required value={form.firstName} onChange={(e) => updateField("firstName", e.target.value)} />
            </label>
            <br />
            <label>Last name
              <input required value={form.lastName} onChange={(e) => updateField("lastName", e.target.value)} />
            </label>
            <br />
            <label>Email
              <input required type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} />
            </label>
            <br />
            <button type="submit" disabled={saving || schedule.isFull}>{saving ? "Creating booking..." : "Confirm booking"}</button>
          </form>
        </div>
      )}
    </div>
  );
}
