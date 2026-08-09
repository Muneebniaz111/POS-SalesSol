import { useState } from "react";

const LOCATIONS = [
  "2117 Nederland Ave, Nederland, TX 77627, United States",
  "2949 College St # 120, Beaumont, TX 77701, United States",
  "550 Dowlen Road, Beaumont, TX 77706, United States",
];

const PHONE = "409-223-7223";
const EMAIL = "support@mobilezonetexas.com";

function ClockIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

function PhoneIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4.5 4h3.2l1.6 4.2-2 1.6a12.5 12.5 0 0 0 5.9 5.9l1.6-2 4.2 1.6v3.2c0 .9-.8 1.6-1.7 1.5A17.5 17.5 0 0 1 3 5.7C2.9 4.8 3.6 4 4.5 4Z" />
    </svg>
  );
}

function MailIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M4.5 7l7.5 6 7.5-6" />
    </svg>
  );
}

function PinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 21s7-6.3 7-11.5a7 7 0 1 0-14 0C5 14.7 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.3" />
    </svg>
  );
}

export default function ContactUs() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", comment: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function update(field) {
    return (e) => {
      setSent(false);
      setForm((f) => ({ ...f, [field]: e.target.value }));
    };
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.email.trim()) {
      setError("Email is required.");
      return;
    }
    setError("");
    const subject = encodeURIComponent(`Website inquiry from ${form.name.trim() || "a customer"}`);
    const body = encodeURIComponent(
      `Name: ${form.name || "-"}\nEmail: ${form.email}\nPhone: ${form.phone || "-"}\n\n${form.comment}`
    );
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-semibold text-ivory">Contact Us</h1>
        <p className="text-muted text-sm">We'd love to hear from you</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          <div className="card">
            <h2 className="text-sm font-semibold text-ivory mb-3">Contact Details</h2>
            <ul className="space-y-2 text-sm text-muted mb-4">
              <li className="flex items-center gap-2">
                <ClockIcon />
                9am to 8pm &middot; Monday to Saturday
              </li>
              <li className="flex items-center gap-2">
                <ClockIcon />
                12pm to 6pm &middot; Sunday
              </li>
            </ul>
            <div className="space-y-2 text-sm border-t border-line pt-4">
              <a href={`tel:${PHONE}`} className="flex items-center gap-2 text-ivory hover:text-sellFg transition-colors">
                <PhoneIcon />
                {PHONE}
              </a>
              <a
                href={`mailto:${EMAIL}`}
                className="flex items-center gap-2 text-ivory hover:text-sellFg transition-colors break-all"
              >
                <MailIcon />
                {EMAIL}
              </a>
            </div>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-ivory mb-3">Our Locations</h2>
            <ul className="space-y-3 text-sm text-muted">
              {LOCATIONS.map((loc) => (
                <li key={loc} className="flex items-start gap-2">
                  <span className="text-sellFg mt-0.5 shrink-0">
                    <PinIcon />
                  </span>
                  <span>{loc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card">
          <h2 className="text-sm font-semibold text-ivory mb-1">Contact Our Customer Service Team</h2>
          <p className="text-xs text-muted mb-4">Send us a message and we'll get back to you.</p>
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div>
              <label className="label" htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                className="input"
                value={form.name}
                onChange={update("name")}
                placeholder="Your name"
                autoComplete="name"
              />
            </div>
            <div>
              <label className="label" htmlFor="contact-email">Email *</label>
              <input
                id="contact-email"
                type="email"
                className="input"
                value={form.email}
                onChange={update("email")}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label" htmlFor="contact-phone">Phone number</label>
              <input
                id="contact-phone"
                type="tel"
                className="input"
                value={form.phone}
                onChange={update("phone")}
                placeholder="(xxx) xxx-xxxx"
                autoComplete="tel"
              />
            </div>
            <div>
              <label className="label" htmlFor="contact-comment">Comment</label>
              <textarea
                id="contact-comment"
                className="input min-h-[110px] resize-y"
                value={form.comment}
                onChange={update("comment")}
                placeholder="How can we help?"
              />
            </div>
            {error && <p className="text-dangerFg text-xs">{error}</p>}
            {sent && (
              <p className="text-sellFg text-xs">
                Opening your email app with this message ready to send…
              </p>
            )}
            <button type="submit" className="btn-primary w-full sm:w-auto">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
