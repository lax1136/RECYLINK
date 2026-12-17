import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import RequestPickupForm from "../components/RequestPickupForm";
import { useCallback, useEffect, useState } from "react";

function ListingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/listings/${id}`);
        setListing(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load listing");
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await api.delete(`/listings/${id}`);
      navigate("/listings");
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete listing");
    }
  };

  const handleCancelPickup = async () => {
  if (!window.confirm("Cancel this pickup?")) return;
  try {
    await api.patch(`/pickups/${activePickup._id}/status`, {
      status: "cancelled",
    });
    setActivePickup(null);
  } catch (err) {
    setError(err.response?.data?.message || "Could not cancel pickup");
  }
};

  const [activePickup, setActivePickup] = useState(null);

const loadActivePickup = useCallback(async () => {
  try {
    const res = await api.get("/pickups");
    const active = res.data.find(
      (p) =>
        p.listing?._id === id &&
        ["requested", "accepted"].includes(p.status)
    );
    setActivePickup(active || null);
  } catch (err) {
    setError(err.response?.data?.message || "Could not load pickup");
  }
}, [id]);

useEffect(() => {
  loadActivePickup();
}, [loadActivePickup]);

  if (loading) return <p>Loading...</p>;
  if (error && !listing) return <p>{error}</p>;

  const isOwner = user && listing.seller?._id === user._id;
  return (
    <div>
      <Link to="/listings">← Back to listings</Link>
      <h2>{listing.title}</h2>
      {error && <p>{error}</p>}

            {listing.images?.length > 0 && (
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {listing.images.map((url, i) => (
            <a key={url} href={url} target="_blank" rel="noreferrer">
              <img
                src={url}
                alt={`${listing.title} photo ${i + 1}`}
                style={{ width: "200px", height: "200px", objectFit: "cover" }}
              />
            </a>
          ))}
        </div>
      )}

      <p>{listing.description}</p>
      <p>Category: {listing.category}</p>
      <p>Quantity: {listing.quantity} {listing.unit}</p>
      {listing.expectedPrice != null && <p>Expected price: ₹{listing.expectedPrice}</p>}
      <p>Status: {listing.status}</p>
      {listing.pickupAddress && <p>Pickup: {listing.pickupAddress}</p>}
      <p>Seller: {listing.seller?.name}</p>

      {isOwner && (
        <div>
          <Link to={`/listings/${id}/edit`}>Edit</Link>
          <button onClick={handleDelete}>Delete</button>
        </div>
      )}
  
       {isOwner && activePickup && (
  <div>
    <h3>Active pickup</h3>
    <p>Collector: {activePickup.collector?.name}</p>
    <p>Status: {activePickup.status}</p>
    <button onClick={handleCancelPickup}>Cancel pickup</button>
  </div>
)}

{isOwner && listing.status === "available" && !activePickup && (
  <RequestPickupForm listingId={listing._id} onCreated={loadActivePickup} />
)}
    </div>
  );
}

export default ListingDetails;