"use client";

// The sponsor inquiry form. It posts to FormSubmit (formsubmit.co), which emails each inquiry to
// sponsorship.formEmail in content/site.json; no server of our own is needed on GitHub Pages.
// The first inquiry sends an "Activate form" email to that address: open it and click the link
// once, then every inquiry after that arrives as a normal email. Errors show under their fields
// on submit; a failure keeps everything typed; the "sent" line shows only after a real send.
import { useEffect, useRef, useState, type FormEvent, type ReactElement } from "react";

type Fields = { name: string; company: string; email: string; phone: string; tier: string; message: string };
const EMPTY: Fields = { name: "", company: "", email: "", phone: "", tier: "", message: "" };

export function SponsorForm({ endpoint, tiers, subject }: { endpoint: string; tiers: { id: string; name: string }[]; subject: string }) {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [note, setNote] = useState("");
  const [honey, setHoney] = useState("");
  const form = useRef<HTMLFormElement>(null);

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
    setStatus("sending");
    setNote("Sending…");
    const tierName = tiers.find((t) => t.id === f.tier)?.name ?? "Not sure yet";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          Name: f.name.trim(),
          Company: f.company.trim(),
          email: f.email.trim(),
          Phone: f.phone.trim() || "Not given",
          "Tier of interest": tierName,
          Message: f.message.trim() || "No message",
          _subject: `${subject}: ${f.company.trim()} (${tierName})`,
          _template: "table",
          _captcha: "false",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
      if (res.ok && String(data.success) === "true") {
        setStatus("sent");
        setNote(`Thanks, ${f.name.trim().split(" ")[0]}. Your sponsor inquiry is in, and the sales team will be in touch.`);
        setF(EMPTY);
        setErrors({});
      } else {
        setStatus("failed");
        setNote(data.message ? `Your inquiry didn't go through: ${data.message}` : "Your inquiry didn't go through. Please try again, or call the sales team.");
      }
    } catch {
      setStatus("failed");
      setNote("Your inquiry didn't go through (no connection). Please try again, or call the sales team.");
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
        <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send sponsor inquiry"}
        </button>
        <p className={`form__status${status === "sent" ? " is-sent" : status === "failed" ? " is-failed" : ""}`} role="status">
          {note}
        </p>
      </div>
    </form>
  );
}
