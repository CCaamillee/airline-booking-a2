export default function HomePage() {
  return (
    <div className="container">
      <section className="hero">
        <div>
          <h1>Luxury point-to-point flights from Dairy Flat.</h1>
          <p>
            Search real scheduled flights, book a seat, view your invoice, and manage your bookings for our fictitious airline network.
          </p>
          <div className="button-row">
            <a className="btn" href="/search">Search scheduled flights</a>
            <a className="btn secondary" href="/my-bookings">Find my booking</a>
          </div>
        </div>
        <div className="hero-card">
          <h2>Available destinations</h2>
          <p className="muted">Sydney, Rotorua, Claris, Tuuta Airport, and Lake Tekapo.</p>
          <div className="flight-meta">
            <span className="badge">NZNE hub</span>
            <span className="badge">Real calendar dates</span>
            <span className="badge">Seat limits</span>
            <span className="badge">Invoice page</span>
          </div>
        </div>
      </section>
    </div>
  );
}
