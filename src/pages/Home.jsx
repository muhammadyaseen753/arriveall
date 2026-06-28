import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getHotels } from "../api/client";
import HotelCard from "../components/HotelCard";
import "./Home.css";

export default function Home() {
  const [regions, setRegions] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getHotels()
      .then((hotels) => {
        setFeatured(hotels.slice(0, 3));
        setRegions([...new Set(hotels.map((h) => h.region))]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(search ? `/hotels?search=${encodeURIComponent(search)}` : "/hotels");
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-eyebrow">No agency, no markup — straight to the property</div>
        <h1 className="hero-title">
          Find the room.
          <br />
          <span className="glitch" data-text="Message the hotel.">
            Message the hotel.
          </span>
        </h1>
        <div className="hero-sub">
          <p className="hero-desc">
            ArriveAll lists hotels across every region — properties we don't own and don't
            run. You send an inquiry, the hotel replies, and we relay their answer back to you
            by email or WhatsApp. <strong>No call centers in between.</strong>
          </p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search city, region, or hotel name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="marquee-section">
        <div className="marquee-track">
          {[...regions, ...regions].map((r, i) => (
            <span className="marquee-item" key={i}>
              <span className="dot" /> {r}
            </span>
          ))}
          {regions.length === 0 && (
            <>
              <span className="marquee-item"><span className="dot" /> Sindh</span>
              <span className="marquee-item"><span className="dot" /> Punjab</span>
              <span className="marquee-item"><span className="dot" /> Islamabad</span>
              <span className="marquee-item"><span className="dot" /> Gilgit-Baltistan</span>
            </>
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <div className="section-num">01</div>
            <h2 className="section-title">Featured Stays</h2>
          </div>
          <Link to="/hotels" className="section-link">
            Browse all hotels
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 12L12 2M12 2H4M12 2V10" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>
        </div>
        {loading ? (
          <div className="card-grid">
            {[0, 1, 2].map((i) => <div className="hotel-card-skeleton skeleton" key={i} />)}
          </div>
        ) : (
          <div className="card-grid">
            {featured.map((h) => <HotelCard hotel={h} key={h._id} />)}
          </div>
        )}
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-header">
          <div>
            <div className="section-num">02</div>
            <h2 className="section-title">How It Works</h2>
          </div>
        </div>
        <div className="process-list">
          <div className="process-item">
            <div className="process-step">01</div>
            <div className="process-name">Browse</div>
            <div className="process-desc">
              Filter hotels by region, city, star rating, and budget. Every listing is a real
              property — we don't own any of them.
            </div>
          </div>
          <div className="process-item">
            <div className="process-step">02</div>
            <div className="process-name">Inquire</div>
            <div className="process-desc">
              Pick your dates and room type and send the inquiry. You get a reference ID
              instantly — no account required.
            </div>
          </div>
          <div className="process-item">
            <div className="process-step">03</div>
            <div className="process-name">Hotel Replies</div>
            <div className="process-desc">
              The hotel receives your inquiry by email and responds with availability,
              confirmation, or alternatives.
            </div>
          </div>
          <div className="process-item">
            <div className="process-step">04</div>
            <div className="process-name">We Relay It</div>
            <div className="process-desc">
              Track your reference anytime, or wait for our message by email or WhatsApp the
              moment the hotel responds.
            </div>
          </div>
        </div>
      </section>

      <div className="about-strip">
        <div>
          <div className="about-label">Why ArriveAll</div>
          <h2 className="about-headline">
            Built for travelers tired of <br />
            booking-engine markups.
          </h2>
        </div>
        <div>
          <p className="about-body">
            We don't run a single one of these hotels. We're the messenger between you and the
            front desk — fast, direct, and without the commission baked into every other
            platform's price.
          </p>
          <div className="about-stats">
            <div>
              <div className="stat-num">{regions.length || "—"}</div>
              <div className="stat-label">Regions</div>
            </div>
            <div>
              <div className="stat-num">{featured.length ? "Live" : "—"}</div>
              <div className="stat-label">Hotel Inbox</div>
            </div>
            <div>
              <div className="stat-num">2</div>
              <div className="stat-label">Reply Channels</div>
            </div>
          </div>
          <Link to="/hotels" className="about-cta">
            Find a stay
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 12L12 2M12 2H4M12 2V10" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>
        </div>
      </div>

      <section className="track-cta">
        <div>
          <div className="section-num">03</div>
          <h2>Already sent an inquiry?</h2>
          <p>Look up your reference ID to see the hotel's response, the moment it arrives.</p>
        </div>
        <Link to="/track" className="btn btn-outline">
          Track my booking
        </Link>
      </section>
    </div>
  );
}
