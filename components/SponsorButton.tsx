import { getContent, sponsorHref, telHref, phoneText } from "@/lib/content";
import { ArrowRight } from "./icons";
import { SponsorLink } from "./SponsorLink";

/** Every "Become a sponsor" button. While sponsorship.contactEmail is empty it goes to /sponsors;
 *  once an email is set it becomes a prefilled email, with no code change. */
export function SponsorButton({ className = "btn btn--primary", href: to }: { className?: string; href?: string }) {
  const c = getContent();
  const fallback = sponsorHref(c);
  const href = to ?? fallback.href;
  const external = to ? false : fallback.external;
  const label = (
    <>
      Become a sponsor
      <ArrowRight />
    </>
  );
  return external ? (
    <a className={className} href={href}>
      {label}
    </a>
  ) : (
    <SponsorLink className={className} href={href}>
      {label}
    </SponsorLink>
  );
}

/** The sales team's email and phone on /sponsors; while there is no email yet, a "coming soon" note. */
export function SponsorContact() {
  const c = getContent();
  const email = c.sponsorship.contactEmail.trim();
  const phone = c.sponsorship.contactPhone.trim();
  if (email) {
    return (
      <div className="note sales" id="sponsor-contact">
        <h2 className="sales__title">Talk to the sales team</h2>
        <p className="sales__lines">
          <a className="link link--tap" href={sponsorHref(c).href}>
            {email}
          </a>
          {phone && (
            <a className="link link--tap" href={telHref(phone)}>
              Call the director at {phoneText(phone)}
            </a>
          )}
        </p>
      </div>
    );
  }
  return (
    <p className="note" id="sponsor-contact">
      Sponsorship contact details are coming soon. Follow{" "}
      <a className="link" href={c.footer.instagram} rel="noopener">
        {c.footer.instagramHandle} on Instagram
      </a>{" "}
      for the announcement.
    </p>
  );
}
