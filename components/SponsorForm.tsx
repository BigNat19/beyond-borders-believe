"use client";

// The sponsor inquiry form. It posts to Forminit (forminit.com) when sponsorship.formId is set in
// content/site.json, which stores each inquiry and emails it to the Forminit account's address;
// otherwise to FormSubmit (formsubmit.co) for sponsorship.formEmail. No server of our own is needed. Errors show under their fields
// on submit. On send, the button draws a checkmark and holds 2 seconds before the thank-you.
//
// Speed: FormSubmit's server often takes 15-30 seconds to answer. So the form
//  - opens the connection to formsubmit.co as soon as the page loads (preconnect),
//  - sends a "simple" form-encoded request, which skips the browser's extra CORS preflight
//    round trip that a JSON request needs (that alone saved one 15-30 s wait),
//  - shows the thank-you straight away and finishes sending in the background (keepalive, so
//    it completes even if the visitor leaves the page). If the send fails, the thank-you is
//    replaced by the error and everything the visitor typed is put back.
import { useEffect, useRef, useState, type FormEvent, type ReactElement } from "react";
import { preconnect } from "react-dom";

type Fields = { name: string; company: string; email: string; phone: string; tier: string; message: string };
const EMPTY: Fields = { name: "", company: "", email: "", phone: "", tier: "", message: "" };

// If the send fails (FormSubmit down, no connection), the form offers to open the visitor's own
// email app with the whole inquiry already written, addressed to the sales team.
export function SponsorForm({
  endpoint,
  tiers,
  subject,
  mailTo,
}: {
  endpoint: string;
  tiers: { id: string; name: string }[];
  subject: string;
  mailTo?: string;
}) {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "checking" | "sent" | "failed">("idle");
  const [note, setNote] = useState("");
  const [fallback, setFallback] = useState<string | null>(null);
  const [honey, setHoney] = useState("");
  const form = useRef<HTMLFormElement>(null);
  preconnect(new URL(endpoint).origin, { crossOrigin: "anonymous" });

  // "Become a Gold sponsor" (venue map) and ?tier=gold links preselect the tier
  useEffect(() => {
    const pick = (id: string) => tiers.some((t) => t.id === id) && setF((x) => ({ ...x, tier: id }));
    const q = new URLSearchParams(window.location.search).get("tier");
    if (q) pick(q);
    const onTier = (e: Event) => pick(String((e as CustomEvent).detail));
    window.addEventListener("sponsor-tier", onTier);
    return () => window.removeEventListener("sponsor-tier", onTier);
  }, [tiers]);

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));

  function check(v: Fields) {
    const out: Partial<Record<keyof Fields, string>> = {};
    if (!v.name.trim()) out.name = "Write your name.";
    if (!v.company.trim()) out.company = "Please enter your business or organization.";
    if (!v.email.trim()) out.email = "Please enter an email address so the sales team can reply.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) out.email = "Please enter a complete email address, such as name@business.ca.";
    if (v.phone.trim() && !/^\+?[0-9][0-9 ().-]{6,}$/.test(v.phone.trim())) out.phone = "Please enter a phone number such as 519-555-0123, or leave this field blank.";
    return out;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs = check(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      setStatus("idle");
      setNote(`${Object.keys(errs).length === 1 ? "One field needs" : `${Object.keys(errs).length} fields need`} a fix.`);
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (honey) {
      setStatus("sent"); // a bot filled the hidden field: pretend, send nothing
      return;
    }
    const sent = f;
    const firstName = sent.name.trim().split(" ")[0];
    const tierName = tiers.find((t) => t.id === sent.tier)?.name ?? "Not sure yet";
    // Forminit stores only fields named fi-<type>-<name>; FormSubmit takes plain names
    const forminit = new URL(endpoint).hostname.endsWith("forminit.com");
    // Forminit rules: sender names allow only letters, digits, spaces and - . _ ' (curly
    // apostrophes straightened); phone numbers must be international, so North American
    // numbers get +1 and anything else is kept as plain text instead of being rejected.
    const cleanName = sent.name.trim().replace(/[‘’]/g, "'").replace(/[^\p{L}\p{N} .'_-]/gu, " ").replace(/\s+/g, " ").trim();
    const digits = sent.phone.replace(/\D/g, "");
    const intl = sent.phone.trim().startsWith("+")
      ? `+${digits}`
      : digits.length === 10
        ? `+1${digits}`
        : digits.length === 11 && digits.startsWith("1")
          ? `+${digits}`
          : "";
    const body = forminit
      ? new URLSearchParams({
          "fi-sender-fullName": cleanName || sent.name.trim(),
          "fi-sender-email": sent.email.trim(),
          ...(intl ? { "fi-sender-phone": intl } : sent.phone.trim() ? { "fi-text-phone": sent.phone.trim() } : {}),
          "fi-text-company": sent.company.trim(),
          "fi-text-tier": tierName,
          "fi-text-message": sent.message.trim() || "No message",
        })
      : new URLSearchParams({
      Name: sent.name.trim(),
      Company: sent.company.trim(),
      email: sent.email.trim(),
      Phone: sent.phone.trim() || "Not given",
      "Tier of interest": tierName,
      Message: sent.message.trim() || "No message",
      _subject: `${subject}: ${sent.company.trim()} (${tierName})`,
      _template: "table",
      _captcha: "false",
    });
    // The button turns into a drawn checkmark and holds for 2 seconds, then the thank-you shows.
    // The send starts right away and finishes in the background (FormSubmit could take 15-30 s).
    setStatus("checking");
    setNote("Sending…");
    let failed: string | null = null;
    let shown = false;
    setFallback(null);
    const fail = (why: string) => {
      failed = why;
      if (mailTo) {
        const text = [
          `Name: ${sent.name.trim()}`,
          `Company: ${sent.company.trim()}`,
          `Email: ${sent.email.trim()}`,
          `Phone: ${sent.phone.trim() || "Not given"}`,
          `Tier of interest: ${tierName}`,
          "",
          sent.message.trim(),
        ].join("\n");
        setFallback(`mailto:${mailTo}?subject=${encodeURIComponent(`${subject}: ${sent.company.trim()} (${tierName})`)}&body=${encodeURIComponent(text)}`);
      }
      if (!shown) return; // the 2-second pause will show it
      setStatus("failed");
      setNote(why);
      setF(sent); // put back everything they typed
    };
    window.setTimeout(() => {
      shown = true;
      if (failed) {
        setStatus("failed");
        setNote(failed);
        return; // fields were never cleared
      }
      setStatus("sent");
      setNote(`Thank you, ${firstName}. Your sponsorship inquiry has been sent to the sales team, who will be in touch shortly.`);
      setF(EMPTY);
      setErrors({});
    }, 2000);
    try {
      // form-encoded with only safelisted headers = no CORS preflight
      const res = await fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body, keepalive: true });
      const data = (await res.json().catch(() => ({}))) as {
        success?: string | boolean;
        message?: string;
        error?: string;
        fieldName?: string;
        submission?: { hashId?: string };
      };
      const ok = forminit ? res.ok && typeof data.submission?.hashId === "string" : res.ok && String(data.success) === "true";
      if (!ok) {
        if (forminit) console.error("Forminit:", data); // never shown to the visitor
        const generic = "Your inquiry could not be sent. Please try again, or contact the sales team by phone.";
        fail(
          forminit
            ? data.error === "TOO_MANY_REQUESTS"
              ? "Too many inquiries were sent in a short time. Please wait a moment, then try again."
              : /email/i.test(data.fieldName ?? data.message ?? "")
                ? "Please check the email address and try again."
                : generic
            : data.message
              ? `Your inquiry could not be sent: ${data.message}`
              : generic,
        );
      }
    } catch {
      fail("Your inquiry could not be sent because of a connection problem. Please try again, or contact the sales team by phone.");
    }
  }

  const field = (k: keyof Fields, label: string, input: ReactElement, hint?: string) => (
    <div className={`field${errors[k] ? " has-error" : ""}`}>
      <label htmlFor={`sf-${k}`}>
        {label}
        {hint && <span className="field__hint"> {hint}</span>}
      </label>
      {input}
      {errors[k] && (
        <p className="field__error" id={`sf-${k}-error`}>
          {errors[k]}
        </p>
      )}
    </div>
  );
  const a11y = (k: keyof Fields) => ({ id: `sf-${k}`, name: k, "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `sf-${k}-error` : undefined });

  return (
    <form ref={form} className="sform" noValidate onSubmit={submit}>
      <div className="sform__grid">
        {field("name", "Your name", <input type="text" autoComplete="name" value={f.name} onChange={set("name")} {...a11y("name")} />)}
        {field("company", "Business or organization", <input type="text" autoComplete="organization" value={f.company} onChange={set("company")} {...a11y("company")} />)}
        {field("email", "Email", <input type="email" autoComplete="email" inputMode="email" value={f.email} onChange={set("email")} {...a11y("email")} />)}
        {field("phone", "Phone", <input type="tel" autoComplete="tel" inputMode="tel" value={f.phone} onChange={set("phone")} {...a11y("phone")} />, "(optional)")}
        {field(
          "tier",
          "Tier you're interested in",
          <select value={f.tier} onChange={set("tier")} {...a11y("tier")}>
            <option value="">Not sure yet</option>
            {tiers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>,
          "(optional)",
        )}
      </div>
      {field("message", "Anything you'd like the sales team to know", <textarea rows={4} value={f.message} onChange={set("message")} {...a11y("message")} />, "(optional)")}
      {/* hidden from people; bots fill it in */}
      <div className="sform__trap" aria-hidden="true">
        <label htmlFor="sf-honey">Leave this empty</label>
        <input id="sf-honey" type="text" tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
      </div>
      <div className="sform__foot">
        <button type="submit" className={`btn btn--primary sform__send${status === "checking" ? " is-checking" : ""}`} disabled={status === "checking"} aria-busy={status === "checking"}>
          <span className="sform__send-label">Send sponsor inquiry</span>
          <svg className="sform__check" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="10" pathLength="1" />
            <path d="M7 12.5l3.2 3.2L17 9" pathLength="1" />
          </svg>
        </button>
        <p className={`form__status${status === "sent" ? " is-sent" : status === "failed" ? " is-failed" : ""}`} role="status">
          {note}
          {status === "failed" && fallback && (
            <>
              {" "}
              <a className="link" href={fallback}>
                Email your inquiry instead
              </a>
              , with your details already filled in.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
