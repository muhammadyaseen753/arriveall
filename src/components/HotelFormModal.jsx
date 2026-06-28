import { useState } from "react";

const emptyRoom = () => ({ type: "", capacity: 2, pricePerNight: "", available: true });

export default function HotelFormModal({ hotel, onClose, onSave, saving }) {
  const isEdit = Boolean(hotel?._id);

  const [form, setForm] = useState({
    name: hotel?.name || "",
    description: hotel?.description || "",
    region: hotel?.region || "",
    city: hotel?.city || "",
    address: hotel?.address || "",
    starRating: hotel?.starRating || 4,
    pricePerNight: hotel?.pricePerNight || "",
    currency: hotel?.currency || "PKR",
    contactEmail: hotel?.contactEmail || "",
    contactPhone: hotel?.contactPhone || "",
    contactWhatsapp: hotel?.contactWhatsapp || "",
    imageUrl: hotel?.images?.[0] || "",
    amenitiesText: hotel?.amenities?.join(", ") || "",
  });
  const [rooms, setRooms] = useState(hotel?.rooms?.length ? hotel.rooms : [emptyRoom()]);
  const [error, setError] = useState("");

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const updateRoom = (idx, key, value) => {
    setRooms((r) => r.map((room, i) => (i === idx ? { ...room, [key]: value } : room)));
  };
  const addRoom = () => setRooms((r) => [...r, emptyRoom()]);
  const removeRoom = (idx) => setRooms((r) => r.filter((_, i) => i !== idx));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.region || !form.city || !form.address || !form.pricePerNight || !form.contactEmail || !form.contactPhone) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!rooms.length || rooms.some((r) => !r.type || !r.pricePerNight)) {
      setError("Every room needs a type and a price.");
      return;
    }
    setError("");

    const payload = {
      name: form.name,
      description: form.description,
      region: form.region,
      city: form.city,
      address: form.address,
      starRating: Number(form.starRating),
      pricePerNight: Number(form.pricePerNight),
      currency: form.currency,
      contactEmail: form.contactEmail,
      contactPhone: form.contactPhone,
      contactWhatsapp: form.contactWhatsapp,
      images: form.imageUrl ? [form.imageUrl] : [],
      amenities: form.amenitiesText.split(",").map((a) => a.trim()).filter(Boolean),
      rooms: rooms.map((r) => ({
        type: r.type,
        capacity: Number(r.capacity) || 1,
        pricePerNight: Number(r.pricePerNight),
        available: r.available !== false,
      })),
    };
    onSave(payload);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{isEdit ? "Edit Hotel" : "Add Hotel"}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="form-error-banner">{error}</div>}

          <div className="field-group">
            <label className="field-label">Hotel name</label>
            <input value={form.name} onChange={update("name")} placeholder="Pearl Continental Karachi" />
          </div>
          <div className="field-group">
            <label className="field-label">Description</label>
            <textarea rows={2} value={form.description} onChange={update("description")} placeholder="A short description guests will see…" />
          </div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label">Region</label>
              <input value={form.region} onChange={update("region")} placeholder="Sindh" />
            </div>
            <div className="field-group">
              <label className="field-label">City</label>
              <input value={form.city} onChange={update("city")} placeholder="Karachi" />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">Address</label>
            <input value={form.address} onChange={update("address")} placeholder="Club Road, Karachi" />
          </div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label">Star rating</label>
              <select value={form.starRating} onChange={update("starRating")}>
                {[5, 4, 3, 2, 1].map((s) => <option value={s} key={s}>{s} Star</option>)}
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Base price / night (PKR)</label>
              <input type="number" value={form.pricePerNight} onChange={update("pricePerNight")} placeholder="25000" />
            </div>
          </div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label">Contact email</label>
              <input type="email" value={form.contactEmail} onChange={update("contactEmail")} placeholder="reservations@hotel.com" />
            </div>
            <div className="field-group">
              <label className="field-label">Contact phone</label>
              <input value={form.contactPhone} onChange={update("contactPhone")} placeholder="+92-21-111-505-505" />
            </div>
          </div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label">WhatsApp number (optional)</label>
              <input value={form.contactWhatsapp} onChange={update("contactWhatsapp")} placeholder="923001234567" />
            </div>
            <div className="field-group">
              <label className="field-label">Image URL (optional)</label>
              <input value={form.imageUrl} onChange={update("imageUrl")} placeholder="https://…" />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">Amenities (comma separated)</label>
            <input value={form.amenitiesText} onChange={update("amenitiesText")} placeholder="Free WiFi, Pool, Gym, Spa" />
          </div>

          <div className="field-label" style={{ marginTop: 8, marginBottom: 4 }}>Room Types</div>
          {rooms.map((room, idx) => (
            <div className="room-edit-row" key={idx}>
              <input
                placeholder="Room type (e.g. Deluxe Room)"
                value={room.type}
                onChange={(e) => updateRoom(idx, "type", e.target.value)}
              />
              <input
                type="number"
                placeholder="Capacity"
                value={room.capacity}
                onChange={(e) => updateRoom(idx, "capacity", e.target.value)}
              />
              <input
                type="number"
                placeholder="Price/night"
                value={room.pricePerNight}
                onChange={(e) => updateRoom(idx, "pricePerNight", e.target.value)}
              />
              <label className="room-available-toggle">
                <input
                  type="checkbox"
                  checked={room.available !== false}
                  onChange={(e) => updateRoom(idx, "available", e.target.checked)}
                />
                Available
              </label>
              {rooms.length > 1 && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeRoom(idx)}>×</button>
              )}
            </div>
          ))}
          <button type="button" className="btn btn-outline btn-sm" onClick={addRoom} style={{ marginBottom: 24 }}>
            + Add room type
          </button>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner" /> : isEdit ? "Save changes" : "Add hotel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
