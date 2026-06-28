import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getHotels } from "../api/client";
import HotelCard from "../components/HotelCard";
import "./Hotels.css";

export default function Hotels() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hotels, setHotels] = useState([]);
  const [allHotels, setAllHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [region, setRegion] = useState(searchParams.get("region") || "");
  const [stars, setStars] = useState(searchParams.get("stars") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  // load full set once to derive the region list for the filter dropdown
  useEffect(() => {
    getHotels().then(setAllHotels).catch(() => {});
  }, []);

  const regions = useMemo(() => [...new Set(allHotels.map((h) => h.region))].sort(), [allHotels]);

  useEffect(() => {
    setLoading(true);
    setError("");
    const params = {};
    if (search) params.search = search;
    if (region) params.region = region;
    if (stars) params.stars = stars;
    if (maxPrice) params.maxPrice = maxPrice;

    getHotels(params)
      .then(setHotels)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, region, stars, maxPrice]);

  // keep the URL in sync so filters survive a refresh / are shareable
  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (region) params.region = region;
    if (stars) params.stars = stars;
    if (maxPrice) params.maxPrice = maxPrice;
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, region, stars, maxPrice]);

  const clearFilters = () => {
    setSearch("");
    setRegion("");
    setStars("");
    setMaxPrice("");
  };

  const hasFilters = search || region || stars || maxPrice;

  return (
    <div className="hotels-page section">
      <div className="section-header">
        <div>
          <div className="section-num">{hotels.length || 0} Listed</div>
          <h2 className="section-title">All Hotels</h2>
        </div>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name, city, or region…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="filter-search"
        />
        <select value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">All Regions</option>
          {regions.map((r) => (
            <option value={r} key={r}>{r}</option>
          ))}
        </select>
        <select value={stars} onChange={(e) => setStars(e.target.value)}>
          <option value="">Any Star Rating</option>
          {[5, 4, 3, 2, 1].map((s) => (
            <option value={s} key={s}>{s} Star{s > 1 ? "s" : ""}</option>
          ))}
        </select>
        <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
          <option value="">Any Budget</option>
          <option value="10000">Under PKR 10,000</option>
          <option value="20000">Under PKR 20,000</option>
          <option value="35000">Under PKR 35,000</option>
          <option value="100000">Under PKR 100,000</option>
        </select>
        {hasFilters && (
          <button className="btn btn-ghost" onClick={clearFilters}>
            Clear filters ×
          </button>
        )}
      </div>

      {error && <div className="form-error-banner">{error}</div>}

      {loading ? (
        <div className="card-grid">
          {[0, 1, 2, 3, 4, 5].map((i) => <div className="hotel-card-skeleton skeleton" key={i} />)}
        </div>
      ) : hotels.length === 0 ? (
        <div className="empty-state">
          <div className="eyebrow">No matches</div>
          <h3>No hotels fit those filters</h3>
          <p>Try widening your region, star rating, or budget — or clear filters to see everything.</p>
        </div>
      ) : (
        <div className="card-grid">
          {hotels.map((h) => <HotelCard hotel={h} key={h._id} />)}
        </div>
      )}
    </div>
  );
}
