const LABELS = {
  pending: "Pending",
  hotel_notified: "Hotel Notified",
  confirmed: "Confirmed",
  declined: "Declined",
  cancelled: "Cancelled",
};

export default function StatusPill({ status }) {
  return (
    <span className={`status-pill status-${status}`}>
      <span className="dot" />
      {LABELS[status] || status}
    </span>
  );
}
