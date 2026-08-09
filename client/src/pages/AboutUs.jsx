function ArrowIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function AboutUs() {
  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="text-xs uppercase tracking-widest text-sellFg font-mono mb-1">About Us</p>
        <h1 className="text-xl font-semibold text-ivory">Who we are</h1>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <img
            src="/aboutus.png"
            alt="Mobile Zone Texas"
            className="h-56 sm:h-72 md:h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <div className="p-5 sm:p-7 flex flex-col justify-center">
            <h2 className="text-2xl sm:text-3xl font-semibold text-ivory leading-tight">
              Your Connection to Latest Technology
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted">
              Your trusted destination for smartphones, gadgets, and tech solutions.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ivory">
              We make premium technology accessible through flexible purchase and lease options.
              Designed for real people, real needs.
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-ivory mb-2">Sell, Trade &amp; Repair</h2>
        <p className="text-sm text-muted leading-relaxed mb-5 max-w-2xl">
          Upgrade smarter by selling or trading your old device. Need a fix? Our expert repair
          services help extend the life of your devices.
        </p>
        <a
          href="https://mobilezonetexas.com/pages/sell-trade"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary inline-flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          Sell Your Device
          <ArrowIcon />
        </a>
      </div>
    </div>
  );
}
