import { House } from "@/components/house/house";
import { Listen } from "@/components/landing/listen";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#stage">
        Go to the stage
      </a>
      <SiteHeader />
      <main>
        <House>
          <Listen />
        </House>
      </main>
      <SiteFooter />
    </>
  );
}
