import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["plastic", "paper", "metal", "glass", "ewaste", "other"];
const STATUSES = ["available", "reserved", "picked", "cancelled"];

function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/listings/${id}`);
        const l = res.data;

        // only the seller may edit; others go back to the details page
        if (user && l.seller?._id !== user._id) {
          navigate(`/listings/${id}`);
          return;
        }

        setForm({
          title: l.title || "",
          description: l.description || "",
          category: l.category,
          quantity: l.quantity,
          unit: l.unit,
          expectedPrice: l.expectedPrice ?? "",
          pickupAddress: l.pickupAddress || "",
          status: l.status,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load listing");
      }
    };
    fetchListing();
  }, [id, user, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const payload = { ...form, quantity: Number(form.quantity) };
      if (form.expectedPrice === "") {
        delete payload.expectedPrice;
      } else {
        payload.expectedPrice = Number(form.expectedPrice);
      }

      await api.put(`/listings/${id}`, payload);
      navigate(`/listings/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update listing");
    } finally {
      setSubmitting(false);
    }
  };

  if (error && !form) return <p>{error}</p>;
  if (!form) return <p>Loading...</p>;

  return (
    <div>
      <h2>Edit Listing</h2>
      {error && <p>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input name="title" value={form.title} onChange={handleChange} required />

        <textarea name="description" value={form.description} onChange={handleChange} />

        <select name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <input
          name="quantity"
          type="number"
          min="0.1"
          step="any"
          value={form.quantity}
          onChange={handleChange}
          required
        />

        <select name="unit" value={form.unit} onChange={handleChange}>
          <option value="kg">kg</option>
          <option value="pieces">pieces</option>
        </select>

        <input
          name="expectedPrice"
          type="number"
          min="0"
          placeholder="Expected price (₹, optional)"
          value={form.expectedPrice}
          onChange={handleChange}
        />

        <input
          name="pickupAddress"
          placeholder="Pickup address"
          value={form.pickupAddress}
          onChange={handleChange}
        />

        <select name="status" value={form.status} onChange={handleChange}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}

export default EditListing;