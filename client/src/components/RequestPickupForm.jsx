import { useEffect, useState } from "react";
import api from "../api/axios";

function RequestPickupForm({ listingId, onCreated }) {
  console.log("RequestPickupForm mounted", listingId);
  const [collectors, setCollectors] = useState([]);
  const [form, setForm] = useState({ collectorId: "", scheduledAt: "", notes: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCollectors = async () => {
      try {
        const res = await api.get("/users/collectors");
        setCollectors(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load collectors");
      }
    };
    fetchCollectors();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const payload = { listingId, collectorId: form.collectorId };
      if (form.scheduledAt) payload.scheduledAt = form.scheduledAt;
      if (form.notes) payload.notes = form.notes;

      await api.post("/pickups", payload);
      setSuccess("Pickup requested. Waiting for the collector to respond.");
      setForm({ collectorId: "", scheduledAt: "", notes: "" });
      if (onCreated) onCreated();
    } catch (err) {
      setError(err.response?.data?.message || "Could not request pickup");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h3>Request a collector</h3>
      {error && <p>{error}</p>}
      {success && <p>{success}</p>}

      {collectors.length === 0 ? (
        <p>No collectors available yet.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <select
            name="collectorId"
            value={form.collectorId}
            onChange={handleChange}
            required
          >
            <option value="">Select a collector</option>
            {collectors.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            name="scheduledAt"
            type="datetime-local"
            value={form.scheduledAt}
            onChange={handleChange}
          />

          <textarea
            name="notes"
            placeholder="Notes for the collector (optional)"
            value={form.notes}
            onChange={handleChange}
          />

          <button type="submit" disabled={submitting}>
            {submitting ? "Sending..." : "Send request"}
          </button>
        </form>
      )}
    </div>
  );
}

export default RequestPickupForm;