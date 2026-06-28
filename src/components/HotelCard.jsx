import { Link } from "react-router-dom";
import "./HotelCard.css";

const STAR = "★";

export default function HotelCard({ hotel }) {
  const img = hotel.images?.[0];

  return (
    <Link to={`/hotels/${hotel._id}`} className="hotel-card">
      <div className="hotel-card-media" style={img ? { backgroundImage: `url(${img})` } : undefined}>
        {!img && <div className="hotel-card-media-fallback">{hotel.name.slice(0, 2).toUpperCase()}</div>}
        <div className="hotel-card-region tag">
          <span className="tag-dot" /> {hotel.region}
        </div>
      </div>
      <div className="hotel-card-body">
        <div className="hotel-card-top">
          <h3>{hotel.name}</h3>
          <span className="hotel-card-stars">{STAR.repeat(hotel.starRating)}</span>
        </div>
        <p className="hotel-card-city">{hotel.city}</p>
        <p className="hotel-card-desc">{hotel.description}</p>
        <div className="hotel-card-foot">
          <div>
            <span className="hotel-card-price mono">
              {hotel.currency} {hotel.pricePerNight?.toLocaleString()}
            </span>
            <span className="hotel-card-per"> / night</span>
          </div>
          <span className="hotel-card-cta">View &amp; Inquire →</span>
        </div>
      </div>
    </Link>
  );
}
