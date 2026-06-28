import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getBookings, getHotels } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatusPill from "../components/StatusPill";
import BookingDetailPanel from "../components/BookingDetailPanel";
import "./Admin.css";

const STATUS_FILTERS = ["all", "pending", "hotel_notified", "confirmed", "declined", "cancelled"];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [hotelCount, setHotelCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);

  const load = () => {
    setLoading(true);
    const params = statusFilter !== "all" ? { status: statusFilter } : {};
    Promise.all([getBookings(params), getHotels()])
      .then(([b, h]) => {
        setBookings(b);
        setHotelCount(h.length);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const counts = useMemo(() => {
    const c = { pending: 0, hotel_notified: 0, confirmed: 0, declined: 0, cancelled: 0 };
    bookings.forEach((b) => { if (c[b.status] !== undefined) c[b.status]++; });
    return c;
  }, [bookings]);

  const selectedBooking = bookings.find((b) => b._id === selectedId);

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-head">
          <div>
            <div className="eyebrow">Control room</div>
            <h1>Welcome back, {user?.name?.split(" ")[0] || "Admin"}</h1>
          </div>
          <Link to="/admin/hotels" className="btn btn-outline">Manage Hotels</Link>
        </div>

        <div className="admin-stats">
          <div className="admin-stat">
            <span className="stat-num">{bookings.length}</span>
            <span className="stat-label">{statusFilter === "all" ? "Total Inquiries" : "Filtered Results"}</span>
          </div>
          <div className="admin-stat">
            <span className="stat-num">{counts.pending + counts.hotel_notified}</span>
            <span className="stat-label">Awaiting Hotel Reply</span>
          </div>
          <div className="admin-stat">
            <span className="stat-num">{counts.confirmed}</span>
            <span className="stat-label">Confirmed</span>
          </div>
          <div className="admin-stat">
            <span className="stat-num">{hotelCount ?? "—"}</span>
            <span className="stat-label">Hotels Listed</span>
          </div>
        </div>

        <div className="admin-filter-tabs">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              className={`admin-tab ${statusFilter === s ? "active" : ""}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === "all" ? "All" : s.replace("_", " ")}
            </button>
          ))}
        </div>

        {error && <div className="form-error-banner">{error}</div>}

        <div className="admin-layout">
          <div className="admin-list">
            {loading ? (
              <div className="page-loader"><span className="spinner" /> Loading bookings…</div>
            ) : bookings.length === 0 ? (
              <div className="empty-state">
                <div className="eyebrow">Nothing here</div>
                <h3>No bookings in this view</h3>
                <p>New inquiries from guests will show up here automatically.</p>
              </div>
            ) : (
              bookings.map((b) => (
                <button
                  key={b._id}
                  className={`booking-row ${selectedId === b._id ? "active" : ""}`}
                  onClick={() => setSelectedId(b._id)}
                >
                  <div className="booking-row-top">
                    <span className="mono booking-row-ref">{b.referenceId}</span>
                    <StatusPill status={b.status} />
                  </div>
                  <div className="booking-row-mid">
                    <strong>{b.guestName}</strong>
                    <span className="mono">{b.hotel?.name}</span>
                  </div>
                  <div className="booking-row-bottom">
                    <span>{new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</span>
                    <span>{b.roomType}</span>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="admin-detail">
            {selectedBooking ? (
              <BookingDetailPanel booking={selectedBooking} onUpdated={load} />
            ) : (
              <div className="empty-state admin-detail-empty">
                <div className="eyebrow">Select an inquiry</div>
                <h3>Pick a booking from the list</h3>
                <p>Record what the hotel told you, then forward it to the guest by email or WhatsApp.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
