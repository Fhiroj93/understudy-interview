import Link from "next/link";
import { AiButton } from "@/components/coach/ai-window";
import { site } from "@/config/site";
import { Dimmer } from "./dimmer";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/">
        {site.name}
      </Link>
      <nav className="site-nav" aria-label="Site">
        <Link href="/reviews">
          <span className="wide-only">Your reviews</span>
          <span className="narrow-only">Reviews</span>
        </Link>
        <AiButton />
        <a className="wide-only" href={site.repo}>
          GitHub
        </a>
        <Dimmer />
      </nav>
    </header>
  );
}
