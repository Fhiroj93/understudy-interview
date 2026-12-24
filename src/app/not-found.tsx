import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="page lost">
        <h1>There is no show at this address.</h1>
        <p className="lead">The link may be old, or there is a typing mistake in it.</p>
        <Link className="act" href="/">
          Go to the stage
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
