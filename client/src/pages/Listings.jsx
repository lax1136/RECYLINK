import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Listings() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showMine, setShowMine] = useState(false);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await api.get("/listings");
        // works whether the backend returns [..] or { listings: [..] }
        setListings(Array.isArray(res.data) ? res.data : res.data.listings || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load listings");
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  if (loading) return <p>Loading listings...</p>;
  if (error) return <p>{error}</p>;
  
  const visibleListings = showMine
  ? listings.filter((l) => l.seller?._id === user?._id)
  : listings;

  return (
    <div>
      <h2>Available Waste Listings</h2>
      <Link to="/listings/new">+ Create listing</Link>
      {user && (
        <button onClick={() => setShowMine(!showMine)}>
          {showMine ? "Show All" : "Show My Listings"}
        </button>
      )}

      {visibleListings.length === 0 ? (
        <p>No listings yet.</p>
      ) : (
        <div>
          {visibleListings.map((l) => (
            <div key={l._id} className="listing-card">
              {l.images?.length > 0 ? (
  <img
    src={l.images[0]}
    alt={l.category}
    style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "8px" }}
  />
) : (
  <div
    style={{
      width: "100%",
      height: "160px",
      background: "#eee",
      borderRadius: "8px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#888",
    }}
  >
    No photo
  </div>
)}
              <h3>{l.title}</h3>
              <p>Category: {l.category}</p>
              <p>Quantity: {l.quantity} {l.unit}</p>
              {l.expectedPrice != null && <p>Expected price: ₹{l.expectedPrice}</p>}
              <p>Status: {l.status}</p>
              {l.pickupAddress && <p>Pickup: {l.pickupAddress}</p>}
              {l.seller?.name && <p>Seller: {l.seller.name}</p>}
              <Link to={`/listings/${l._id}`}>View details</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Listings;