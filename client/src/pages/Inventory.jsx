import { useEffect, useState } from "react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import { money } from "../format";

const emptyForm = {
  name: "",
  brand: "",
  category: "phone",
  condition: "new",
  storage: "",
  color: "",
  imei: "",
  costPrice: "",
  sellingPrice: "",
  quantity: 1,
};

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    api
      .get("/products", { params: { search: search || undefined, category } })
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not load inventory."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category]);

  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(p) {
    setForm({
      name: p.name,
      brand: p.brand,
      category: p.category,
      condition: p.condition,
      storage: p.storage,
      color: p.color,
      imei: p.imei,
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      quantity: p.quantity,
    });
    setEditingId(p._id);
    setShowForm(true);
  }

  async function submitForm(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      costPrice: Number(form.costPrice) || 0,
      sellingPrice: Number(form.sellingPrice) || 0,
      quantity: Number(form.quantity) || 0,
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product.");
    }
  }

  async function remove(id) {
    if (!confirm("Remove this device from inventory?")) return;
    await api.delete(`/products/${id}`);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start sm:items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ivory">Inventory</h1>
          <p className="text-muted text-sm">Devices and accessories currently in stock</p>
        </div>
        <button className="btn-primary w-full sm:w-auto" onClick={openAdd}>
          + Add device
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          className="input w-full sm:max-w-xs"
          placeholder="Search name, brand, or IMEI…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input w-full sm:max-w-[160px]" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          <option value="phone">Phone</option>
          <option value="tablet">Tablet</option>
          <option value="laptop">Laptop</option>
          <option value="accessory">Accessory</option>
          <option value="other">Other</option>
        </select>
      </div>

      {showForm && (
        <form onSubmit={submitForm} className="card space-y-3">
          <p className="font-semibold text-ivory text-sm">{editingId ? "Edit device" : "New device"}</p>
          {error && <p className="text-dangerFg text-sm">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            <Field label="Name *">
              <input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="iPhone 13 Pro" />
            </Field>
            <Field label="Brand *">
              <input required className="input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Apple" />
            </Field>
            <Field label="Category">
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="phone">Phone</option>
                <option value="tablet">Tablet</option>
                <option value="laptop">Laptop</option>
                <option value="accessory">Accessory</option>
                <option value="other">Other</option>
              </select>
            </Field>
            <Field label="Condition">
              <select className="input" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                <option value="new">New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </Field>
            <Field label="Storage">
              <input className="input" value={form.storage} onChange={(e) => setForm({ ...form, storage: e.target.value })} placeholder="128GB" />
            </Field>
            <Field label="Color">
              <input className="input" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="Graphite" />
            </Field>
            <Field label="IMEI / Serial">
              <input className="input" value={form.imei} onChange={(e) => setForm({ ...form, imei: e.target.value })} />
            </Field>
            <Field label="Cost price ($)">
              <input type="number" min="0" step="0.01" className="input" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} />
            </Field>
            <Field label="Selling price ($) *">
              <input required type="number" min="0" step="0.01" className="input" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} />
            </Field>
            <Field label="Quantity">
              <input type="number" min="0" className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </Field>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary">{editingId ? "Save changes" : "Add to inventory"}</button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : products.length === 0 ? (
        <EmptyState title="No devices found" hint="Add a device or adjust your search." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {products.map((p) => (
            <div key={p._id} className="card space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-ivory font-medium leading-tight">{p.brand} {p.name}</p>
                  <p className="text-muted text-xs">{[p.storage, p.color, p.condition].filter(Boolean).join(" · ")}</p>
                </div>
                <span
                  className={`tag ${
                    p.quantity <= p.lowStockThreshold ? "text-dangerFg border-danger/40 bg-danger/10" : "text-muted border-line"
                  }`}
                >
                  qty {p.quantity}
                </span>
              </div>
              {p.imei && <p className="font-mono text-[11px] text-muted">SN {p.imei}</p>}
              <div className="flex items-center justify-between pt-1">
                <p className="font-mono text-ivory font-semibold">{money(p.sellingPrice)}</p>
                <div className="flex gap-2">
                  <button className="text-xs text-muted hover:text-ivory underline" onClick={() => openEdit(p)}>Edit</button>
                  <button className="text-xs text-dangerFg hover:brightness-125 underline" onClick={() => remove(p._id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
