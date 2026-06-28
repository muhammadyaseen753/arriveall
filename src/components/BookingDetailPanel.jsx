import { useState } from "react";
import {
  updateBookingStatus,
  notifyGuestEmail,
  notifyGuestWhatsapp,
  contactHotel,
} from "../api/client";
import { useToast } from "../context/ToastContext";
import StatusPill from "./StatusPill";

const STATUS_OPTIONS = ["pending", "hotel_notified", "confirmed", "declined", "cancelled"];

export default function BookingDetailPanel({ booking, onUpdated }) {
  const { showToast } = useToast();
  const [hotelResponse, setHotelResponse] = useState("");
  const [status, setStatus] = useState(booking.status);
  const [savingResponse, setSavingResponse] = useState(false);

  const [forwardMessage, setForwardMessage] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [sendingWhatsapp, setSendingWhatsapp] = useState(false);

  const [hotelChannel, setHotelChannel] = useState("email");
  const [hotelMessage, setHotelMessage] = useState("");
  const [sendingHotel, setSendingHotel] = useState(false);

  const handleSaveResponse = async (e) => {
    e.preventDefault();
    setSavingResponse(true);
    try {
      await updateBookingStatus(booking._id, { status, hotelResponse: hotelResponse || undefined });
      showToast("Status and hotel response saved.");
      setHotelResponse("");
      onUpdated();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSavingResponse(false);
    }
  };

  const handleForward = async (channel) => {
    if (!forwardMessage.trim()) {
      showToast("Write a message to forward first.", "error");
      return;
    }
    const setSending = channel === "email" ? setSendingEmail : setSendingWhatsapp;
    setSending(true);
    try {
      if (channel === "email") {
        await notifyGuestEmail(booking._id, forwardMessage);
      } else {
        await notifyGuestWhatsapp(booking._id, forwardMessage);
      }
      showToast(`Sent to guest via ${channel === "email" ? "Email" : "WhatsApp"}.`);
      setForwardMessage("");
      onUpdated();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSending(false);
    }
  };

  const handleContactHotel = async (e) => {
    e.preventDefault();
    if (!hotelMessage.trim()) return;
    setSendingHotel(true);
    try {
      await contactHotel(booking._id, hotelChannel, hotelMessage);
      showToast(`Message sent to hotel via ${hotelChannel === "email" ? "Email" : "WhatsApp"}.`);
      setHotelMessage("");
      onUpdated();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSendingHotel(false);
    }
  };

  return (
    <div className="detail-panel fade-in">
      <div className="detail-panel-head">
        <div>
          <span className="mono detail-ref">{booking.referenceId}</span>
          <h2>{booking.hotel?.name}</h2>
        </div>
        <StatusPill status={booking.status} />
      </div>

      <div className="detail-grid">
        <div>
          <span className="field-label">Guest</span>
          <span>{booking.guestName}</span>
        </div>
        <div>
          <span className="field-label">Email</span>
          <span className="mono">{booking.guestEmail}</span>
        </div>
        <div>
          <span className="field-label">Phone</span>
          <span className="mono">{booking.guestPhone}</span>
        </div>
        <div>
          <span className="field-label">WhatsApp</span>
          <span className="mono">{booking.guestWhatsapp || booking.guestPhone}</span>
        </div>
        <div>
          <span className="field-label">Check-in</span>
          <span className="mono">{new Date(booking.checkIn).toDateString()}</span>
        </div>
        <div>
          <span className="field-label">Check-out</span>
          <span className="mono">{new Date(booking.checkOut).toDateString()}</span>
        </div>
        <div>
          <span className="field-label">Room</span>
          <span>{booking.roomType} · {booking.guests} guest{booking.guests > 1 ? "s" : ""}</span>
        </div>
        <div>
          <span className="field-label">Estimated total</span>
          <span className="mono">{booking.totalPrice?.toLocaleString()}</span>
        </div>
      </div>

      {booking.specialRequests && (
        <div className="detail-note">
          <span className="field-label">Special requests</span>
          <p>{booking.specialRequests}</p>
        </div>
      )}

      {/* Contact hotel directly */}
      <div className="detail-section">
        <div className="eyebrow">Contact the hotel</div>
        <p className="detail-section-hint">
          {booking.hotel?.contactEmail} · {booking.hotel?.contactWhatsapp || booking.hotel?.contactPhone}
        </p>
        <form className="forward-form" onSubmit={handleContactHotel}>
          <textarea
            rows={2}
            value={hotelMessage}
            onChange={(e) => setHotelMessage(e.target.value)}
            placeholder="Following up on this inquiry — could you confirm availability?"
          />
          <div className="forward-actions">
            <select value={hotelChannel} onChange={(e) => setHotelChannel(e.target.value)}>
              <option value="email">Via Email</option>
              <option value="whatsapp" disabled={!booking.hotel?.contactWhatsapp}>Via WhatsApp</option>
            </select>
            <button className="btn btn-outline btn-sm" disabled={sendingHotel}>
              {sendingHotel ? <span className="spinner" /> : "Send to hotel"}
            </button>
          </div>
        </form>
      </div>

      {/* Record hotel response + status */}
      <div className="detail-section">
        <div className="eyebrow">Record hotel's response</div>
        <p className="detail-section-hint">
          Log what the hotel told you by phone or email, and update the booking status.
        </p>
        <form onSubmit={handleSaveResponse}>
          <div className="field-group">
            <textarea
              rows={3}
              value={hotelResponse}
              onChange={(e) => setHotelResponse(e.target.value)}
              placeholder="e.g. Room confirmed for requested dates, early check-in available on request."
            />
          </div>
          <div className="field-row">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_OPTIONS.map((s) => (
                <option value={s} key={s}>{s.replace("_", " ")}</option>
              ))}
            </select>
            <button className="btn btn-primary" disabled={savingResponse}>
              {savingResponse ? <span className="spinner" /> : "Save"}
            </button>
          </div>
        </form>

        {booking.hotelResponse && (
          <div className="logged-response">
            <span className="field-label">Currently logged response</span>
            <p>{booking.hotelResponse}</p>
          </div>
        )}
      </div>

      {/* Forward to guest */}
      <div className="detail-section detail-section-highlight">
        <div className="eyebrow">Forward to guest</div>
        <p className="detail-section-hint">
          Send the hotel's answer to the guest directly — they'll get it by email or WhatsApp.
        </p>
        <textarea
          rows={3}
          value={forwardMessage}
          onChange={(e) => setForwardMessage(e.target.value)}
          placeholder={booking.hotelResponse || "Type the update to send the guest…"}
        />
        <div className="forward-actions">
          <button className="btn btn-primary btn-sm" disabled={sendingEmail} onClick={() => handleForward("email")}>
            {sendingEmail ? <span className="spinner" /> : "Send via Email"}
          </button>
          <button className="btn btn-outline btn-sm" disabled={sendingWhatsapp} onClick={() => handleForward("whatsapp")}>
            {sendingWhatsapp ? <span className="spinner" /> : "Send via WhatsApp"}
          </button>
        </div>
      </div>

      {/* Message thread */}
      {booking.messageThread?.length > 0 && (
        <div className="detail-section">
          <div className="eyebrow">Activity log</div>
          <div className="thread-list">
            {booking.messageThread.slice().reverse().map((m, i) => (
              <div className={`thread-item thread-${m.sender}`} key={i}>
                <div className="thread-item-head">
                  <span className="mono">{m.sender === "admin" ? "ArriveAll" : "Hotel"}</span>
                  <span className="tag">{m.channel}</span>
                </div>
                <p>{m.message}</p>
                <span className="mono thread-time">{new Date(m.sentAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
