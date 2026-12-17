import { useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const CATEGORIES = ["plastic", "paper", "metal", "glass", "ewaste", "other"];

function CreateListing() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "plastic",
    quantity: "",
    unit: "kg",
    expectedPrice: "",
    pickupAddress: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [images, setImages] = useState([]);    
  const [previews, setPreviews] = useState([]); 

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImages = (e) => {
  const picked = Array.from(e.target.files);
  setImages([...images, ...picked].slice(0, 3)); // keep max 3
  e.target.value = ""; // lets the same file be picked again
};

const removeImage = (index) => {
  setImages(images.filter((_, i) => i !== index));
};

useEffect(() => {
  const urls = images.map((file) => URL.createObjectURL(file));
  setPreviews(urls);
  return () => urls.forEach((url) => URL.revokeObjectURL(url));
}, [images]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = new FormData();
Object.entries(form).forEach(([key, value]) => {
  if (key === "expectedPrice" && value === "") return; // skip empty price
  data.append(key, value);
});
images.forEach((file) => data.append("images", file));

await api.post("/listings", data);
navigate("/listings");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create listing");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2>Create Listing</h2>
      {error && <p>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Title (e.g. 20kg PET bottles)"
          value={form.title}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />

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
          placeholder="Quantity"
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

        <input
  type="file"
  accept="image/*"
  multiple
  onChange={handleImages}
  disabled={images.length >= 3}
/>
<p>{images.length}/3 photos</p>

<div>
  {previews.map((src, i) => (
    <div key={src}>
      <img src={src} alt={`preview ${i + 1}`} width="100" />
      <button type="button" onClick={() => removeImage(i)}>Remove</button>
    </div>
  ))}
</div>

        <button type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Create listing"}
        </button>
      </form>
    </div>
  );
}

export default CreateListing;