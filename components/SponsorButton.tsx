import { getContent, sponsorHref } from "@/lib/content";
import { ArrowRight } from "./icons";
import { SponsorLink } from "./SponsorLink";

/** Every "Become a sponsor" button. While sponsorship.contactEmail is empty it goes to /sponsors;
 *  once an email is set it becomes a prefilled email, with no code change. */
export function SponsorButton({ className = "btn btn--primary" }: { className?: string }) {
  const c = getContent();
  const { href, external } = sponsorHref(c);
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

export function SponsorComingSoon() {
  const c = getContent();
  if (c.sponsorship.contactEmail.trim()) return null;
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
