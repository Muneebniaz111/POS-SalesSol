import { useEffect, useState } from "react";
import api from "../api";
import EmptyState from "../components/EmptyState";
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

export default function Trade() {
  const [oldDevice, setOldDevice] = useState(emptyDevice);
  const [valuation, setValuation] = useState("");
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get("/products", { params: { search: search || undefined } }).then((res) =>
        setProducts(res.data.filter((p) => p.quantity > 0))
      );
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  function addToCart(p) {
    setCart((prev) => {
      const existing = prev.find((c) => c.product === p._id);
      if (existing) {
        if (existing.quantity >= p.quantity) return prev;
        return prev.map((c) => (c.product === p._id ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { product: p._id, name: `${p.brand} ${p.name}`, price: p.sellingPrice, quantity: 1, maxQty: p.quantity }];
    });
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((c) => c.product !== id));
  }

  const subtotal = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  const net = subtotal - (Number(valuation) || 0);

  async function submit() {
    if (!oldDevice.name || !oldDevice.brand || cart.length === 0) return;
    setSubmitting(true);
    setStatus({ type: "", msg: "" });
    try {
      await api.post("/transactions/trade", {
        customerName: customerName || "Walk-in",
        customerPhone,
        oldDevice: { ...oldDevice, valuation: Number(valuation) || 0 },
        newItems: cart.map((c) => ({ product: c.product, quantity: c.quantity })),
        paymentMethod,
      });
      setStatus({
        type: "success",
        msg: net >= 0 ? `Trade complete — customer paid ${money(net)}.` : `Trade complete — store paid customer ${money(Math.abs(net))}.`,
      });
      setOldDevice(emptyDevice);
      setValuation("");
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
    } catch (err) {
      setStatus({ type: "error", msg: err.response?.data?.message || "Trade failed." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ivory">Trade-in</h1>
        <p className="text-muted text-sm">Take in an old device and sell a new one in a single transaction</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="card space-y-3">
            <p className="font-semibold text-ivory text-sm">1. Device coming in</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              <Field label="Name *">
                <input required className="input" value={oldDevice.name} onChange={(e) => setOldDevice({ ...oldDevice, name: e.target.value })} placeholder="iPhone 11" />
              </Field>
              <Field label="Brand *">
                <input required className="input" value={oldDevice.brand} onChange={(e) => setOldDevice({ ...oldDevice, brand: e.target.value })} placeholder="Apple" />
              </Field>
              <Field label="Condition">
                <select className="input" value={oldDevice.condition} onChange={(e) => setOldDevice({ ...oldDevice, condition: e.target.value })}>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </select>
              </Field>
              <Field label="Storage">
                <input className="input" value={oldDevice.storage} onChange={(e) => setOldDevice({ ...oldDevice, storage: e.target.value })} />
              </Field>
              <Field label="Color">
                <input className="input" value={oldDevice.color} onChange={(e) => setOldDevice({ ...oldDevice, color: e.target.value })} />
              </Field>
              <Field label="IMEI / Serial">
                <input className="input" value={oldDevice.imei} onChange={(e) => setOldDevice({ ...oldDevice, imei: e.target.value })} />
              </Field>
            </div>
            <Field label="Trade-in value credited ($) *">
              <input required type="number" min="0" step="0.01" className="input w-full sm:max-w-[220px]" value={valuation} onChange={(e) => setValuation(e.target.value)} />
            </Field>
          </div>

          <div className="space-y-3">
            <p className="font-semibold text-ivory text-sm">2. Device going out</p>
            <input className="input" placeholder="Search inventory to sell…" value={search} onChange={(e) => setSearch(e.target.value)} />
            {products.length === 0 ? (
              <EmptyState title="No matching in-stock items" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {products.map((p) => (
                  <button key={p._id} onClick={() => addToCart(p)} className="card text-left hover:border-trade transition-colors">
                    <p className="text-ivory font-medium text-sm">{p.brand} {p.name}</p>
                    <p className="text-muted text-xs">{[p.storage, p.color, p.condition].filter(Boolean).join(" · ")}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-mono text-tradeFg font-semibold">{money(p.sellingPrice)}</span>
                      <span className="text-[11px] text-muted">{p.quantity} in stock</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card space-y-3 h-fit lg:sticky lg:top-4">
          <p className="font-semibold text-ivory text-sm">Summary</p>
          {cart.length === 0 ? (
            <p className="text-muted text-sm">Add a device from the right column to sell.</p>
          ) : (
            <div className="space-y-2">
              {cart.map((c) => (
                <div key={c.product} className="flex items-center justify-between text-sm gap-2">
                  <p className="text-ivory truncate">{c.name}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-muted">{money(c.price)}</span>
                    <button onClick={() => removeFromCart(c.product)} className="text-dangerFg text-xs">✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-line pt-3 space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted">New device(s)</span><span className="font-mono text-ivory">{money(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Trade-in credit</span><span className="font-mono text-ivory">-{money(valuation || 0)}</span></div>
            <div className="flex justify-between font-semibold pt-1 border-t border-line">
              <span className="text-ivory">{net >= 0 ? "Customer pays" : "Store pays customer"}</span>
              <span className="font-mono text-tradeFg">{money(Math.abs(net))}</span>
            </div>
          </div>

          <div className="border-t border-line pt-3 space-y-2">
            <input className="input" placeholder="Customer name (optional)" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            <input className="input" placeholder="Phone (optional)" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
            <select className="input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="other">Other</option>
            </select>
          </div>

          {status.msg && <p className={`text-sm ${status.type === "success" ? "text-sellFg" : "text-dangerFg"}`}>{status.msg}</p>}

          <button
            className="btn-trade w-full"
            disabled={submitting || cart.length === 0 || !oldDevice.name || !oldDevice.brand || !valuation}
            onClick={submit}
          >
            {submitting ? "Processing…" : "Complete trade"}
          </button>
        </div>
      </div>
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
