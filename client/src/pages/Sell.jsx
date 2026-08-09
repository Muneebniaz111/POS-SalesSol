import { useEffect, useState } from "react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import { money } from "../format";

export default function Sell() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]); // [{product, name, price, quantity, maxQty}]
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

  function updateQty(id, qty) {
    setCart((prev) =>
      prev
        .map((c) => (c.product === id ? { ...c, quantity: Math.max(1, Math.min(qty, c.maxQty)) } : c))
        .filter(Boolean)
    );
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((c) => c.product !== id));
  }

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  async function checkout() {
    if (cart.length === 0) return;
    setSubmitting(true);
    setStatus({ type: "", msg: "" });
    try {
      await api.post("/transactions/sell", {
        customerName: customerName || "Walk-in",
        customerPhone,
        items: cart.map((c) => ({ product: c.product, quantity: c.quantity })),
        paymentMethod,
      });
      setStatus({ type: "success", msg: `Sale complete — ${money(total)} charged.` });
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
    } catch (err) {
      setStatus({ type: "error", msg: err.response?.data?.message || "Sale failed." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ivory">Sell</h1>
        <p className="text-muted text-sm">Ring up a sale from current inventory</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          <input className="input" placeholder="Search inventory to sell…" value={search} onChange={(e) => setSearch(e.target.value)} />
          {products.length === 0 ? (
            <EmptyState title="No matching in-stock items" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {products.map((p) => (
                <button
                  key={p._id}
                  onClick={() => addToCart(p)}
                  className="card text-left hover:border-sell transition-colors"
                >
                  <p className="text-ivory font-medium text-sm">{p.brand} {p.name}</p>
                  <p className="text-muted text-xs">{[p.storage, p.color, p.condition].filter(Boolean).join(" · ")}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-mono text-sellFg font-semibold">{money(p.sellingPrice)}</span>
                    <span className="text-[11px] text-muted">{p.quantity} in stock</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card space-y-3 h-fit lg:sticky lg:top-4">
          <p className="font-semibold text-ivory text-sm">Cart</p>
          {cart.length === 0 ? (
            <p className="text-muted text-sm">Tap a device on the left to add it.</p>
          ) : (
            <div className="space-y-2">
              {cart.map((c) => (
                <div key={c.product} className="flex items-center justify-between text-sm gap-2">
                  <div className="min-w-0">
                    <p className="text-ivory truncate">{c.name}</p>
                    <p className="text-muted text-xs font-mono">{money(c.price)} ea</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      min="1"
                      max={c.maxQty}
                      value={c.quantity}
                      onChange={(e) => updateQty(c.product, Number(e.target.value))}
                      className="input w-14 py-1 px-2 text-center"
                    />
                    <button onClick={() => removeFromCart(c.product)} className="text-dangerFg text-xs px-1">✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}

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

          <div className="flex items-center justify-between border-t border-line pt-3">
            <span className="text-muted text-sm">Total</span>
            <span className="font-mono text-lg text-ivory font-semibold">{money(total)}</span>
          </div>

          {status.msg && (
            <p className={`text-sm ${status.type === "success" ? "text-sellFg" : "text-dangerFg"}`}>{status.msg}</p>
          )}

          <button className="btn-primary w-full" disabled={cart.length === 0 || submitting} onClick={checkout}>
            {submitting ? "Processing…" : "Charge & complete sale"}
          </button>
        </div>
      </div>
    </div>
  );
}
