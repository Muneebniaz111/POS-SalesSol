import { useEffect, useRef, useState } from "react";

const IMAGES = ["/spin1.png", "/spin2.png", "/spin3.png", "/spin4.png"];

/**
 * Small circular showcase that cycles through a handful of promo images,
 * one at a time, on an auto-advancing timer. Purely decorative — it
 * doesn't read or write any app data, so it can't affect the POS workflow.
 */
export default function PromoSpinner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (paused) return undefined;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % IMAGES.length);
    }, 3200);
    return () => clearInterval(timerRef.current);
  }, [paused]);

  return (
    <div className="flex items-center gap-3 shrink-0">
      <div
        className="relative z-0 h-16 w-16 sm:h-20 sm:w-20 shrink-0 origin-top rounded-full overflow-hidden border-2 shadow-sm transition-transform duration-300 ease-out hover:scale-[2.3] hover:z-20 hover:shadow-xl cursor-pointer"
        style={{ borderColor: "rgb(var(--color-sell-fg))" }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        role="img"
        aria-label="Rotating promotions — hover to enlarge"
      >
        {IMAGES.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden={i !== index}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out"
            style={{ opacity: i === index ? 1 : 0 }}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-wide text-muted">Featured</span>
        <div className="flex gap-1">
          {IMAGES.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show promo ${i + 1}`}
              onClick={() => setIndex(i)}
              className="h-1.5 w-1.5 rounded-full transition-colors"
              style={{
                backgroundColor: i === index ? "rgb(var(--color-sell-fg))" : "rgb(var(--color-line))",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
