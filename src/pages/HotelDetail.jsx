import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getHotel } from "../api/client";
import PageLoader from "../components/PageLoader";
import "./HotelDetail.css";

const STAR = "★";

export default function HotelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    getHotel(id)
      .then(setHotel)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const goBook = (roomType) => {
    navigate(`/book/${id}${roomType ? `?room=${encodeURIComponent(roomType)}` : ""}`);
  };

  if (loading) return <PageLoader label="Loading hotel" />;

  if (error || !hotel) {
    return (
      <div className="empty-state">
        <div className="eyebrow">Not found</div>
        <h3>We couldn't load this hotel</h3>
        <p>{error || "It may have been removed."}</p>
        <Link to="/hotels" className="btn btn-outline" style={{ marginTop: 24 }}>
          Back to all hotels
        </Link>
      </div>
    );
  }

  const img = hotel.images?.[0];

  return (
    <div className="hotel-detail">
      <div className="hotel-detail-hero" style={img ? { backgroundImage: `url(${img})` } : undefined}>
        <div className="hotel-detail-hero-overlay">
          <div className="container">
            <span className="tag"><span className="tag-dot" /> {hotel.region}</span>
            <h1>{hotel.name}</h1>
            <div className="hotel-detail-meta">
              <span className="hotel-detail-stars">{STAR.repeat(hotel.starRating)}</span>
              <span className="mono">{hotel.city}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container hotel-detail-body">
        <div className="hotel-detail-main">
          <section>
            <div className="eyebrow">About this property</div>
            <p className="hotel-detail-desc">{hotel.description}</p>
            <p className="hotel-detail-address mono">{hotel.address}</p>
          </section>

          <section>
            <div className="eyebrow">Amenities</div>
            <div className="amenities-grid">
              {hotel.amenities?.map((a) => (
                <span className="amenity-chip" key={a}>{a}</span>
              ))}
            </div>
          </section>

          <section>
            <div className="eyebrow">Room Types</div>
            <div className="room-list">
              {hotel.rooms?.map((room) => (
                <div className={`room-row ${!room.available ? "room-unavailable" : ""}`} key={room.type}>
                  <div>
                    <h4>{room.type}</h4>
                    <span className="mono room-capacity">Sleeps {room.capacity || "—"}</span>
                  </div>
                  <div className="room-row-right">
                    <span className="mono room-price">
                      {hotel.currency} {room.pricePerNight?.toLocaleString()}<span className="room-per">/night</span>
                    </span>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={!room.available}
                      onClick={() => goBook(room.type)}
                    >
                      {room.available ? "Inquire" : "Unavailable"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="hotel-detail-sidebar">
          <div className="booking-card">
            <span className="field-label">From</span>
            <div className="booking-card-price mono">
              {hotel.currency} {hotel.pricePerNight?.toLocaleString()}
              <span className="room-per"> / night</span>
            </div>
            <button className="btn btn-primary btn-block" onClick={() => goBook(null)}>
              Send Booking Inquiry
            </button>
            <p className="booking-card-note">
              You'll get a reference ID instantly. The hotel is notified by email right away.
            </p>
            <div className="booking-card-contact">
              <div className="field-label">Property contact</div>
              <span className="mono">{hotel.contactPhone}</span>
              <span className="mono">{hotel.contactEmail}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
