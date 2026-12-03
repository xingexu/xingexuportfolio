import { LINKS } from "@/app/data";
import { GitHubIcon, LinkedInIcon, MailIcon } from "./PixelIcons";

const SOCIAL_LINKS = [
  { label: "GitHub", href: LINKS.github, Icon: GitHubIcon },
  { label: "LinkedIn", href: LINKS.linkedin, Icon: LinkedInIcon },
  { label: "Email", href: LINKS.email, Icon: MailIcon },
];

export default function SocialLinks({ showLabels = false }: { showLabels?: boolean }) {
  return (
    <nav aria-label="Social and contact" className={`social-links${showLabels ? " social-links-labeled" : ""}`}>
      {showLabels && <span className="social-contact-label">Let’s get in contact</span>}
      {SOCIAL_LINKS.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="icon-btn"
          aria-label={label === "Email" ? "Email xxu767@uwo.ca" : label}
          title={label === "Email" ? "Email xxu767@uwo.ca" : label}
        >
          <Icon size={18} />
          {showLabels && <span>{label}</span>}
        </a>
      ))}
    </nav>
  );
}
