import { useEffect, useState } from "react";
import api from "../api/axios"; 
import { useAuth } from "../context/AuthContext"; 

function MyPickups() {
  const { user } = useAuth();
  const myId = user?._id || user?.id;

  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchPickups = async () => {
    try {
      const res = await api.get("/pickups");
      setPickups(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load pickups");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const updateStatus = async (id, status, successText) => {
  setError("");
  setMessage("");
  try {
    await api.patch(`/pickups/${id}/status`, { status });
    setMessage(successText);
    await fetchPickups();
    setTimeout(() => setMessage(""), 3000); // hide after 3 seconds
  } catch (err) {
    setError(err.response?.data?.message || "Could not update pickup");
  }
};

  if (loading) return <p>Loading pickups...</p>;

  return (
    <div>
      <h2>My Pickups</h2>
      {error && <p>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}
      {pickups.length === 0 && <p>No pickups yet.</p>}

            {pickups.map((p) => {
        const isCollector = (p.collector?._id || p.collector) === myId;
        const isSeller = (p.seller?._id || p.seller) === myId;

        return (
          <div
            key={p._id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "20px",
              marginBottom: "20px",
            }}
          >
            <div>
              <h3>{p.listing?.category || "Listing"}</h3>
              <p>{p.listing?.pickupAddress}</p>
              <p>Status: {p.status}</p>
              <p>Seller: {p.seller?.name}</p>
              <p>Collector: {p.collector?.name}</p>

              {isCollector && p.status === "requested" && (
                <>
                  <button onClick={() => updateStatus(p._id, "accepted", "Pickup accepted!")}>Accept</button>
                  <button onClick={() => updateStatus(p._id, "cancelled", "Pickup denied!")}>Deny</button>
                </>
              )}

              {isCollector && p.status === "accepted" && (
                <button onClick={() => updateStatus(p._id, "completed", "Pickup marked as completed!")}>
                  Mark Completed
                </button>
              )}

              {isSeller && (p.status === "requested" || p.status === "accepted") && (
                <button onClick={() => updateStatus(p._id, "cancelled", "Pickup cancelled")}>Cancel</button>
              )}
            </div>

            <div>
              {p.listing?.images?.[0] ? (
                <img
                  src={p.listing.images[0]}
                  alt={p.listing?.category || "waste"}
                  style={{ width: "180px", height: "180px", objectFit: "cover" }}
                />
              ) : (
                <div style={{ width: "180px", height: "180px", background: "#eee" }}>
                  No photo
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default MyPickups;