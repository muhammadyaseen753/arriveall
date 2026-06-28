export default function PageLoader({ label = "Loading" }) {
  return (
    <div className="page-loader">
      <span className="spinner" />
      <span className="mono">{label}…</span>
    </div>
  );
}
