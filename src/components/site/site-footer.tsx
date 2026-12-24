import Link from "next/link";
import { contactLinks, site } from "@/config/site";

/** Theatres leave one lamp on when everybody has gone home. It is called the ghost light. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <svg className="ghost" viewBox="0 0 220 330" aria-hidden>
        <path className="glow" d="M110 58 8 330h204z" />
        <path className="pool" d="M0 318a110 12 0 0 1 220 0 110 12 0 0 1-220 0z" />
        <path className="stand" d="M107 82h6v232h-6zM78 314h64v7H78zM102 74h16v12h-16z" />
        <circle className="lamp" cx="110" cy="54" r="21" />
        <path className="cage" d="M89 54c0-34 42-34 42 0M110 28v48M89 54h42" />
      </svg>
      <div className="footer-words">
        <p className="display">When everybody has gone home, a theatre leaves one lamp on.</p>
        <ul className="contacts">
          {contactLinks.map(({ label, href }) => (
            <li key={label}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
        <ul className="contacts more">
          <li>
            <a href={site.repo}>The code</a>
          </li>
          <li>
            <a href={`${site.repo}/issues`}>Report a problem</a>
          </li>
          <li>
            <Link href="/privacy">Privacy</Link>
          </li>
        </ul>
        <p>Made by {site.author.name}. Free and open source under the MIT licence.</p>
      </div>
    </footer>
  );
}
