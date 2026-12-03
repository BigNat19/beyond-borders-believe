"use client";

// The sponsor inquiry form. It posts to FormSubmit (formsubmit.co), which emails each inquiry to
// sponsorship.formEmail in content/site.json; no server of our own is needed on GitHub Pages.
// The first inquiry sends an "Activate form" email to that address: open it and click the link
// once, then every inquiry after that arrives as a normal email. Errors show under their fields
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

export function SponsorForm({ endpoint, tiers, subject }: { endpoint: string; tiers: { id: string; name: string }[]; subject: string }) {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "checking" | "sent" | "failed">("idle");
  const [note, setNote] = useState("");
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
    if (!v.company.trim()) out.company = "Write your business or organization.";
    if (!v.email.trim()) out.email = "Write an email address so the sales team can reply.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) out.email = "Write a full email address, like name@business.ca.";
    if (v.phone.trim() && !/^\+?[0-9][0-9 ().-]{6,}$/.test(v.phone.trim())) out.phone = "Write a phone number like 519-555-0123, or leave it blank.";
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
    const body = new URLSearchParams({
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
    // The send starts right away and finishes in the background (FormSubmit can take 15-30 s).
    setStatus("checking");
    setNote("Sending…");
    let failed: string | null = null;
    let shown = false;
    const fail = (why: string) => {
      failed = why;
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
      setNote(`Thanks, ${firstName}. Your sponsor inquiry is on its way to the sales team, and they will be in touch.`);
      setF(EMPTY);
      setErrors({});
    }, 2000);
    try {
      // form-encoded with only safelisted headers = no CORS preflight
      const res = await fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body, keepalive: true });
      const data = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
      if (!(res.ok && String(data.success) === "true")) {
        fail(data.message ? `Your inquiry didn't go through: ${data.message}` : "Your inquiry didn't go through. Please try again, or call the sales team.");
      }
    } catch {
      fail("Your inquiry didn't go through (no connection). Please try again, or call the sales team.");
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
        </p>
      </div>
    </form>
  );
}
