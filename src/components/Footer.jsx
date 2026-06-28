import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-logo">ARRIVE<span>ALL</span></div>
        <p className="footer-tagline">
          One inquiry, every region. We pass your request straight to the hotel —
          no call centers, no markup.
        </p>
      </div>
      <div className="footer-grid">
        <div>
          <div className="footer-heading">Platform</div>
          <a href="/hotels">Browse hotels</a>
          <a href="/track">Track a booking</a>
          <a href="/admin/login">Hotel / Admin login</a>
        </div>
        <div>
          <div className="footer-heading">How it works</div>
          <span>01 — Find a hotel in your region</span>
          <span>02 — Send a booking inquiry</span>
          <span>03 — Hotel replies, we relay it to you</span>
        </div>
        <div>
          <div className="footer-heading">Contact</div>
          <a href="mailto:hello@arriveall.pk">hello@arriveall.pk</a>
          <span>Karachi · Lahore · Islamabad</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ArriveAll — All rights reserved</span>
        <span>Independent booking relay, not affiliated with listed properties</span>
      </div>
    </footer>
  );
}
