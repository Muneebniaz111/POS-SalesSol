import { Routes, Route } from "react-router-dom";
import { useLayoutEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Sell from "./pages/Sell";
import Buy from "./pages/Buy";
import Trade from "./pages/Trade";
import Transactions from "./pages/Transactions";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";

function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem("starsolutions-theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("starsolutions-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row overflow-x-hidden"
      style={{
        backgroundColor: "rgb(var(--color-ink))",
        color: "rgb(var(--color-ivory))",
      }}
    >
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main className="flex-1 min-w-0 px-3 py-4 sm:px-4 md:px-6 lg:px-8 md:py-6 pb-24 md:pb-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/sell" element={<Sell />} />
          <Route path="/buy" element={<Buy />} />
          <Route path="/trade" element={<Trade />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
        </Routes>
      </main>
    </div>
  );
}
