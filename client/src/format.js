export function money(n) {
  const v = Number(n) || 0;
  return v.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function shortDate(d) {
  return new Date(d).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const TYPE_STYLES = {
  sell: { label: "SELL", cls: "text-sellFg border-sell/40 bg-sell/10" },
  buy: { label: "BUY", cls: "text-buyFg border-buy/40 bg-buy/10" },
  trade: { label: "TRADE", cls: "text-tradeFg border-trade/40 bg-trade/10" },
};
