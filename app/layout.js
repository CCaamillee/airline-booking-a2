import "./globals.css";

export const metadata = {
  title: "Dairy Flat Air Booking",
  description: "Online booking system for a fictitious airline"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <a className="brand" href="/">Dairy Flat Air</a>
          <nav>
            <a href="/search">Search flights</a>
            <a href="/my-bookings">My bookings</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          159.352 Assignment 2 · Next.js · MongoDB Atlas · Vercel
        </footer>
      </body>
    </html>
  );
}
