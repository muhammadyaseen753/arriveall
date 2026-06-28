import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="empty-state" style={{ padding: "140px 24px" }}>
      <div className="eyebrow">404</div>
      <h3>This page wandered off-route</h3>
      <p>The page you're looking for doesn't exist, or has moved.</p>
      <Link to="/" className="btn btn-outline" style={{ marginTop: 24 }}>
        Back to ArriveAll
      </Link>
    </div>
  );
}
