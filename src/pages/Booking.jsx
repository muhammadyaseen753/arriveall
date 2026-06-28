import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate, Link } from "react-router-dom";
import { getHotel, createBooking } from "../api/client";
import PageLoader from "../components/PageLoader";
import "./Booking.css";

const todayISO = () => new Date().toISOString().split("T")[0];

export default function Booking() {
  const { hotelId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const [form, setForm] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    guestWhatsapp: "",
    checkIn: todayISO(),
    checkOut: "",
    guests: 1,
    roomType: searchParams.get("room") || "",
    specialRequests: "",
  });

  useEffect(() => {
    getHotel(hotelId)
      .then((h) => {
        setHotel(h);
        if (!form.roomType && h.rooms?.length) {
          setForm((f) => ({ ...f, roomType: h.rooms[0].type }));
        }
      })
      .catch((err) => setServerError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotelId]);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.guestName.trim()) e.guestName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.guestEmail)) e.guestEmail = "Enter a valid email";
    if (!form.guestPhone.trim()) e.guestPhone = "Required";
    if (!form.checkIn) e.checkIn = "Required";
    if (!form.checkOut) e.checkOut = "Required";
    if (form.checkIn && form.checkOut && new Date(form.checkOut) <= new Date(form.checkIn)) {
      e.checkOut = "Must be after check-in";
    }
    if (!form.roomType) e.roomType = "Choose a room type";
    if (!form.guests || form.guests < 1) e.guests = "At least 1 guest";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setSubmitting(true);
    setServerError("");
    try {
      const booking = await createBooking({ ...form, hotel: hotelId, guests: Number(form.guests) });
      setConfirmation(booking);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Preparing inquiry" />;

  if (serverError && !hotel) {
    return (
      <div className="empty-state">
        <div className="eyebrow">Couldn't load hotel</div>
        <h3>{serverError}</h3>
        <Link to="/hotels" className="btn btn-outline" style={{ marginTop: 24 }}>Back to hotels</Link>
      </div>
    );
  }

  if (confirmation) {
    return (
      <div className="confirmation-page container">
        <div className="confirmation-card fade-in">
          <div className="eyebrow">Inquiry sent</div>
          <h1>We've messaged {hotel.name}.</h1>
          <p className="confirmation-sub">
            Your reference ID is below — save it to track the hotel's reply at any time.
          </p>
          <div className="reference-box mono">{confirmation.referenceId}</div>
          <div className="confirmation-details">
            <div>
              <span className="field-label">Room</span>
              <span>{confirmation.roomType}</span>
            </div>
            <div>
              <span className="field-label">Check-in</span>
              <span className="mono">{new Date(confirmation.checkIn).toDateString()}</span>
            </div>
            <div>
              <span className="field-label">Check-out</span>
              <span className="mono">{new Date(confirmation.checkOut).toDateString()}</span>
            </div>
            <div>
              <span className="field-label">Estimated total</span>
              <span className="mono">{hotel.currency} {confirmation.totalPrice?.toLocaleString()}</span>
            </div>
          </div>
          <p className="confirmation-note">
            The hotel has been emailed automatically. As soon as they respond, we'll reach you by
            email or WhatsApp — or check back any time with your reference ID.
          </p>
          <div className="confirmation-actions">
            <button className="btn btn-primary" onClick={() => navigate(`/track?ref=${confirmation.referenceId}`)}>
              Track this booking
            </button>
            <Link to="/hotels" className="btn btn-outline">Browse more hotels</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page container">
      <div className="section-header">
        <div>
          <div className="eyebrow">Booking inquiry</div>
          <h1 className="booking-title">{hotel.name}</h1>
          <span className="mono booking-subtitle">{hotel.city}, {hotel.region}</span>
        </div>
      </div>

      {serverError && <div className="form-error-banner">{serverError}</div>}

      <form className="booking-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <div className="eyebrow">Your details</div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="guestName">Full name</label>
              <input id="guestName" value={form.guestName} onChange={update("guestName")} placeholder="Ayesha Khan" />
              {errors.guestName && <div className="field-error">{errors.guestName}</div>}
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="guestPhone">Phone</label>
              <input id="guestPhone" value={form.guestPhone} onChange={update("guestPhone")} placeholder="+92 300 1234567" />
              {errors.guestPhone && <div className="field-error">{errors.guestPhone}</div>}
            </div>
          </div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="guestEmail">Email</label>
              <input id="guestEmail" type="email" value={form.guestEmail} onChange={update("guestEmail")} placeholder="you@example.com" />
              {errors.guestEmail && <div className="field-error">{errors.guestEmail}</div>}
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="guestWhatsapp">WhatsApp (optional)</label>
              <input id="guestWhatsapp" value={form.guestWhatsapp} onChange={update("guestWhatsapp")} placeholder="923001234567" />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="eyebrow">Stay details</div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="checkIn">Check-in</label>
              <input id="checkIn" type="date" min={todayISO()} value={form.checkIn} onChange={update("checkIn")} />
              {errors.checkIn && <div className="field-error">{errors.checkIn}</div>}
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="checkOut">Check-out</label>
              <input id="checkOut" type="date" min={form.checkIn} value={form.checkOut} onChange={update("checkOut")} />
              {errors.checkOut && <div className="field-error">{errors.checkOut}</div>}
            </div>
          </div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="roomType">Room type</label>
              <select id="roomType" value={form.roomType} onChange={update("roomType")}>
                <option value="">Select a room</option>
                {hotel.rooms?.map((r) => (
                  <option value={r.type} key={r.type} disabled={!r.available}>
                    {r.type} — {hotel.currency} {r.pricePerNight?.toLocaleString()}/night{!r.available ? " (unavailable)" : ""}
                  </option>
                ))}
              </select>
              {errors.roomType && <div className="field-error">{errors.roomType}</div>}
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="guests">Guests</label>
              <input id="guests" type="number" min="1" value={form.guests} onChange={update("guests")} />
              {errors.guests && <div className="field-error">{errors.guests}</div>}
            </div>
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="specialRequests">Special requests (optional)</label>
            <textarea
              id="specialRequests"
              rows={3}
              value={form.specialRequests}
              onChange={update("specialRequests")}
              placeholder="Late check-in, room preference, accessibility needs…"
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? <span className="spinner" /> : "Send Inquiry to Hotel"}
        </button>
        <p className="booking-form-note">
          No account needed. The hotel is notified immediately by email, and you'll get a
          reference ID to track their response.
        </p>
      </form>
    </div>
  );
}
