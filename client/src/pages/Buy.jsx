import { useState } from "react";
import api from "../api";
import { money } from "../format";

const emptyDevice = {
  name: "",
  brand: "",
  category: "phone",
  condition: "used",
  storage: "",
  color: "",
  imei: "",
};

export default function Buy() {
  const [device, setDevice] = useState(emptyDevice);
  const [valuation, setValuation] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [submitting, setSubmitting] = useState(false);

  const suggestedResale = valuation ? Math.round(Number(valuation) * 1.3) : "";

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", msg: "" });
    try {
      await api.post("/transactions/buy", {
        customerName: customerName || "Walk-in",
        customerPhone,
        device,
        valuation: Number(valuation) || 0,
        sellingPrice: Number(sellingPrice) || suggestedResale || 0,
        paymentMethod,
        notes,
      });
      setStatus({ type: "success", msg: `Purchase recorded — ${money(valuation)} paid out. Device added to inventory.` });
      setDevice(emptyDevice);
      setValuation("");
      setSellingPrice("");
      setCustomerName("");
      setCustomerPhone("");
      setNotes("");
    } catch (err) {
      setStatus({ type: "error", msg: err.response?.data?.message || "Could not record purchase." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ivory">Buy from customer</h1>
        <p className="text-muted text-sm">Purchase a used device — it's added straight to inventory</p>
      </div>

      <form onSubmit={submit} className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          <Field label="Device name *">
            <input required className="input" value={device.name} onChange={(e) => setDevice({ ...device, name: e.target.value })} placeholder="Galaxy S22" />
          </Field>
          <Field label="Brand *">
            <input required className="input" value={device.brand} onChange={(e) => setDevice({ ...device, brand: e.target.value })} placeholder="Samsung" />
          </Field>
          <Field label="Category">
            <select className="input" value={device.category} onChange={(e) => setDevice({ ...device, category: e.target.value })}>
              <option value="phone">Phone</option>
              <option value="tablet">Tablet</option>
              <option value="laptop">Laptop</option>
              <option value="accessory">Accessory</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Condition">
            <select className="input" value={device.condition} onChange={(e) => setDevice({ ...device, condition: e.target.value })}>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
              <option value="new">New (sealed)</option>
            </select>
          </Field>
          <Field label="Storage">
            <input className="input" value={device.storage} onChange={(e) => setDevice({ ...device, storage: e.target.value })} placeholder="256GB" />
          </Field>
          <Field label="Color">
            <input className="input" value={device.color} onChange={(e) => setDevice({ ...device, color: e.target.value })} placeholder="Black" />
          </Field>
          <Field label="IMEI / Serial">
            <input className="input" value={device.imei} onChange={(e) => setDevice({ ...device, imei: e.target.value })} />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-line pt-3">
          <Field label="Amount to pay customer ($) *">
            <input required type="number" min="0" step="0.01" className="input" value={valuation} onChange={(e) => setValuation(e.target.value)} />
          </Field>
          <Field label={`Resale price ($) ${suggestedResale ? `— suggested ${money(suggestedResale)}` : ""}`}>
            <input type="number" min="0" step="0.01" className="input" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} placeholder={suggestedResale ? String(suggestedResale) : ""} />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-line pt-3">
          <Field label="Customer name">
            <input className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Walk-in" />
          </Field>
          <Field label="Phone">
            <input className="input" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
          </Field>
          <Field label="Payment method">
            <select className="input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Notes">
            <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Condition notes, accessories included…" />
          </Field>
        </div>

        {status.msg && <p className={`text-sm ${status.type === "success" ? "text-sellFg" : "text-dangerFg"}`}>{status.msg}</p>}

        <button type="submit" className="btn-buy w-full" disabled={submitting}>
          {submitting ? "Recording…" : `Record purchase${valuation ? ` — pay ${money(valuation)}` : ""}`}
        </button>
      </form>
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
