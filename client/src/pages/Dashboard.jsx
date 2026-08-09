import { useEffect, useState } from "react";
import api from "../api";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import PromoSpinner from "../components/PromoSpinner";
import { money, shortDate, TYPE_STYLES } from "../format";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/summary")
      .then((res) => setSummary(res.data))
      .catch(() => setError("Could not reach the server. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ivory">Dashboard</h1>
          <p className="text-muted text-sm">Today's activity at a glance</p>
        </div>
        <PromoSpinner />
      </div>

      {loading ? (
        <p className="text-muted">Loading dashboard…</p>
      ) : error ? (
        <EmptyState title={error} hint="Start the server with `npm run dev` in /server" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <StatCard label="Sales today" value={money(summary.todaySales)} accent="text-sellFg" />
            <StatCard label="Paid out today" value={money(summary.todayBuys)} accent="text-buyFg" />
            <StatCard label="Devices in stock" value={summary.totalUnits} />
            <StatCard
              label="Low stock"
              value={summary.lowStockCount}
              accent={summary.lowStockCount > 0 ? "text-dangerFg" : "text-ivory"}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <StatCard label="Inventory value (retail)" value={money(summary.inventoryValue)} />
            <StatCard label="Products listed" value={summary.totalProducts} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-ivory mb-2">Recent transactions</h2>
            {summary.recentTransactions.length === 0 ? (
              <EmptyState title="No transactions yet" hint="Sales, buys, and trades will show up here." />
            ) : (
              <div className="card p-0 overflow-hidden">
                {summary.recentTransactions.map((t, i) => {
                  const style = TYPE_STYLES[t.type];
                  return (
                    <div
                      key={t._id}
                      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3 text-sm ${
                        i !== summary.recentTransactions.length - 1 ? "border-b border-line" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`tag ${style.cls}`}>{style.label}</span>
                        <span className="truncate text-ivory">{t.customerName}</span>
                      </div>
                      <div className="text-left sm:text-right shrink-0 sm:ml-3">
                        <p className="font-mono text-ivory">{money(t.totalAmount)}</p>
                        <p className="text-muted text-xs">{shortDate(t.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
