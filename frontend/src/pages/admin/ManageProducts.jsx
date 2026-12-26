import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../api";
import { useAuth } from "../../context/AuthContext";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  fabric: "",
  color: "",
  occasion: "wedding",
  images: "",
  imageColors: "",
  stock: "",
};

const splitList = (text) =>
  text
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x !== "");

function ManageProducts() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      const { data } = await API.get("/products");
      setProducts(data);
    } catch {
      setError("Sarees load nahi ho payi.");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const imageList = splitList(form.images);
  const colorList = splitList(form.imageColors);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (colorList.length > 0 && colorList.length !== imageList.length) {
      setError(
        `Photos ${imageList.length} hain, lekin photo colors ${colorList.length} hain. Dono ki ginti barabar honi chahiye.`
      );
      return;
    }

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : 0,
      fabric: form.fabric,
      color: form.color,
      occasion: form.occasion,
      images: imageList,
      imageColors: colorList,
      stock: Number(form.stock),
    };

    try {
      if (editingId) {
        await API.put(`/products/${editingId}`, payload);
        setMessage("Saree update ho gayi.");
      } else {
        await API.post("/products", payload);
        setMessage("Saree add ho gayi.");
      }
      setForm(emptyForm);
      setEditingId(null);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Kuch galat hua");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      originalPrice: product.originalPrice || "",
      fabric: product.fabric,
      color: product.color,
      occasion: product.occasion,
      images: (product.images || []).join(", "),
      imageColors: (product.imageColors || []).join(", "),
      stock: product.stock,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Is saree ko delete karna hai?")) return;
    try {
      await API.delete(`/products/${id}`);
      setMessage("Saree delete ho gayi.");
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Delete nahi hua");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="p-8 text-center">
        <p className="text-lg">Ye page sirf admin ke liye hai.</p>
        <Link to="/login" className="text-maroon underline">
          Login karo
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="text-3xl font-bold text-maroon mb-6">Manage Sarees</h1>

      {message && (
        <p className="mb-4 p-3 rounded bg-green-100 text-green-800">{message}</p>
      )}
      {error && (
        <p className="mb-4 p-3 rounded bg-red-100 text-red-700">{error}</p>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow grid md:grid-cols-2 gap-4 mb-8"
      >
        <h2 className="md:col-span-2 text-xl font-semibold text-maroon">
          {editingId ? "Saree Edit Karo" : "Nayi Saree Add Karo"}
        </h2>

        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} className="border rounded px-3 py-2" required />
        <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} className="border rounded px-3 py-2" required />
        <input name="originalPrice" type="number" placeholder="Original price (optional, discount ke liye)" value={form.originalPrice} onChange={handleChange} className="border rounded px-3 py-2" />
        <input name="fabric" placeholder="Fabric (Silk, Cotton...)" value={form.fabric} onChange={handleChange} className="border rounded px-3 py-2" required />
        <input name="color" placeholder="Color (pehli photo ka color)" value={form.color} onChange={handleChange} className="border rounded px-3 py-2" required />

        <select name="occasion" value={form.occasion} onChange={handleChange} className="border rounded px-3 py-2">
          <option value="wedding">Wedding</option>
          <option value="festival">Festival</option>
          <option value="office">Office</option>
          <option value="party">Party</option>
        </select>

        <input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} className="border rounded px-3 py-2" required />

        <div className="md:col-span-2">
          <input
            name="images"
            placeholder="Photos: /images/saree1-1.jpg, /images/saree1-2.jpg, /images/saree1-3.jpg"
            value={form.images}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
          <p className="mt-1 text-sm text-gray-600">
            Ek se zyada photo ho to comma (,) laga kar likho. Pehli photo card par dikhegi.
          </p>
        </div>

        <div className="md:col-span-2">
          <input
            name="imageColors"
            placeholder="Photo colors: Green, Orange, Red, Pink"
            value={form.imageColors}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
          <p className="mt-1 text-sm text-gray-600">
            Har photo ka color, usi order mein jisme upar photos likhi hain. Pehla color upar wale
            Color field ke barabar rakho. Khaali chhodoge to saari photos par wahi Color dikhega.
          </p>

          {imageList.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {imageList.map((img, i) => (
                <span
                  key={`${img}-${i}`}
                  className={`text-xs px-2 py-1 rounded border ${
                    colorList.length > 0 && !colorList[i]
                      ? "border-red-400 text-red-700 bg-red-50"
                      : "border-maroon text-maroon bg-cream"
                  }`}
                >
                  Photo {i + 1} → {colorList[i] || "—"}
                </span>
              ))}
            </div>
          )}
        </div>

        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className="md:col-span-2 border rounded px-3 py-2" rows="3" required />

        <div className="md:col-span-2 flex gap-3">
          <button type="submit" className="bg-maroon text-cream px-6 py-2 rounded hover:bg-gold">
            {editingId ? "Update" : "Add Saree"}
          </button>
          {editingId && (
            <button type="button" onClick={handleCancel} className="border px-6 py-2 rounded">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {products.map((p) => {
          const photoCount = p.images?.length || 0;
          const colorCount = p.imageColors?.length || 0;
          const needsColors = photoCount > 1 && colorCount !== photoCount;

          return (
            <div
              key={p._id}
              className="bg-white p-4 rounded-lg shadow flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <h3 className="font-semibold text-maroon">{p.name}</h3>
                <p className="text-sm text-gray-600">
                  {p.fabric} • {p.color} • {p.occasion} • Stock: {p.stock} • Photos: {photoCount}
                </p>
                <p className="font-bold text-gold">₹{p.price}</p>
                {photoCount > 1 &&
                  (needsColors ? (
                    <p className="text-xs text-red-600 font-semibold">
                      ⚠ Photo colors set nahi ({colorCount}/{photoCount}). Edit karke bharo.
                    </p>
                  ) : (
                    <p className="text-xs text-green-700">Photo colors set ✓</p>
                  ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => handleEdit(p)} className="text-maroon underline">
                  Edit
                </button>
                <button onClick={() => handleDelete(p._id)} className="text-red-600 underline">
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ManageProducts;