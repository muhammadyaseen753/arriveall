import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getHotels, createHotel, updateHotel, deleteHotel } from "../api/client";
import { useToast } from "../context/ToastContext";
import HotelFormModal from "../components/HotelFormModal";
import "./Admin.css";

export default function AdminHotels() {
  const { showToast } = useToast();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = edit
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getHotels()
      .then(setHotels)
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editing?._id) {
        await updateHotel(editing._id, payload);
        showToast("Hotel updated.");
      } else {
        await createHotel(payload);
        showToast("Hotel added.");
      }
      setEditing(null);
      load();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (hotel) => {
    if (!window.confirm(`Remove ${hotel.name} from listings? This can't be undone from the UI.`)) return;
    try {
      await deleteHotel(hotel._id);
      showToast("Hotel removed.");
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-head">
          <div>
            <div className="eyebrow">Listings</div>
            <h1>Manage Hotels</h1>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <Link to="/admin" className="btn btn-ghost">← Back to bookings</Link>
            <button className="btn btn-primary" onClick={() => setEditing({})}>
              + Add Hotel
            </button>
          </div>
        </div>

        {loading ? (
          <div className="page-loader"><span className="spinner" /> Loading hotels…</div>
        ) : (
          <div className="hotel-manage-table">
            <div className="hotel-manage-row hotel-manage-head">
              <span>Name</span>
              <span>Region / City</span>
              <span>Stars</span>
              <span>Price / night</span>
              <span>Rooms</span>
              <span></span>
            </div>
            {hotels.map((h) => (
              <div className="hotel-manage-row" key={h._id}>
                <span className="hotel-manage-name">{h.name}</span>
                <span className="mono">{h.city}, {h.region}</span>
                <span>{"★".repeat(h.starRating)}</span>
                <span className="mono">{h.currency} {h.pricePerNight?.toLocaleString()}</span>
                <span className="mono">{h.rooms?.length || 0}</span>
                <span className="hotel-manage-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(h)}>Edit</button>
                  <button className="btn btn-ghost btn-sm hotel-manage-delete" onClick={() => handleDelete(h)}>Remove</button>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing !== null && (
        <HotelFormModal
          hotel={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
          saving={saving}
        />
      )}
    </div>
  );
}
