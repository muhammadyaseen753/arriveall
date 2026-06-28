import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { trackBooking } from "../api/client";
import StatusPill from "../components/StatusPill";
import "./TrackBooking.css";

export default function TrackBooking() {
  const [searchParams] = useSearchParams();
  const [ref, setRef] = useState(searchParams.get("ref") || "");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const runSearch = async (value) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const data = await trackBooking(trimmed);
      setBooking(data);
    } catch (err) {
      setBooking(null);
      setError(err.message || "We couldn't find a booking with that reference.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get("ref")) runSearch(searchParams.get("ref"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(ref);
  };

  return (
    <div className="track-page container">
      <div className="eyebrow">Track a booking</div>
      <h1 className="track-title">Look up your inquiry</h1>
      <p className="track-sub">
        Enter the reference ID you received after sending an inquiry — it looks like
        <span className="mono"> AA-L8KJ29</span>.
      </p>

      <form className="track-form" onSubmit={handleSubmit}>
        <input
          value={ref}
          onChange={(e) => setRef(e.target.value.toUpperCase())}
          placeholder="AA-XXXXXX"
          className="mono"
        />
        <button className="btn btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : "Track"}
        </button>
      </form>

      {searched && !loading && error && (
        <div className="empty-state">
          <div className="eyebrow">Not found</div>
          <h3>No booking matches that reference</h3>
          <p>{error} Double-check the ID from your confirmation screen and try again.</p>
        </div>
      )}

      {booking && (
        <div className="track-result fade-in">
          <div className="track-result-head">
            <div>
              <span className="field-label">Reference</span>
              <span className="mono track-ref">{booking.referenceId}</span>
            </div>
            <StatusPill status={booking.status} />
          </div>

          <div className="track-result-grid">
            <div>
              <span className="field-label">Hotel</span>
              <span>{booking.hotel?.name}, {booking.hotel?.city}</span>
            </div>
            <div>
              <span className="field-label">Room</span>
              <span>{booking.roomType}</span>
            </div>
            <div>
              <span className="field-label">Check-in</span>
              <span className="mono">{new Date(booking.checkIn).toDateString()}</span>
            </div>
            <div>
              <span className="field-label">Check-out</span>
              <span className="mono">{new Date(booking.checkOut).toDateString()}</span>
            </div>
          </div>

          {booking.hotelResponse ? (
            <div className="hotel-response-box">
              <div className="eyebrow">Hotel's response</div>
              <p>{booking.hotelResponse}</p>
              {booking.hotelRespondedAt && (
                <span className="mono response-time">
                  Replied {new Date(booking.hotelRespondedAt).toLocaleString()}
                </span>
              )}
            </div>
          ) : (
            <div className="waiting-box">
              <div className="eyebrow">Awaiting response</div>
              <p>
                The hotel has been notified and hasn't replied yet. We'll let you know by
                email or WhatsApp as soon as they do — feel free to check back anytime.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
