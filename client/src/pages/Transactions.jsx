import { useEffect, useState } from "react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import { money, shortDate, TYPE_STYLES } from "../format";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [type, setType] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get("/transactions", { params: { type } })
      .then((res) => setTransactions(res.data))
      .finally(() => setLoading(false));
  }, [type]);

  return (
    <div className="space-y-4">
      <div className="flex items-start sm:items-center justify-between flex-col sm:flex-row gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ivory">Transaction history</h1>
          <p className="text-muted text-sm">Every sale, purchase, and trade-in</p>
        </div>
        <select className="input w-full sm:max-w-[160px]" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All types</option>
          <option value="sell">Sell</option>
          <option value="buy">Buy</option>
          <option value="trade">Trade</option>
        </select>
      </div>

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions yet" />
      ) : (
        <div className="space-y-3">
          {transactions.map((t) => {
            const style = TYPE_STYLES[t.type];
            return (
              <div key={t._id} className="card">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className={`tag ${style.cls}`}>{style.label}</span>
                    <div>
                      <p className="text-ivory text-sm font-medium">{t.customerName}</p>
                      <p className="text-muted text-xs">{shortDate(t.createdAt)}</p>
                    </div>
                  </div>
                  <p className="font-mono text-ivory font-semibold">{money(t.totalAmount)}</p>
                </div>

                {(t.items?.length > 0 || t.tradeIn) && (
                  <div className="mt-3 pt-3 border-t border-line text-sm space-y-1">
                    {t.items?.map((li, i) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:justify-between gap-1 text-muted">
                        <span className="min-w-0 break-words">{li.quantity} × {li.name}</span>
                        <span className="font-mono">{money(li.price * li.quantity)}</span>
                      </div>
                    ))}
                    {t.tradeIn && (
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-muted">
                        <span className="min-w-0 break-words">Received: {t.tradeIn.brand} {t.tradeIn.name} {t.tradeIn.storage ? `(${t.tradeIn.storage})` : ""}</span>
                        <span className="font-mono">-{money(t.tradeIn.valuation)}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
