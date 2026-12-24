import type { Metadata } from "next";
import { Earlier } from "@/components/review/earlier";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export const metadata: Metadata = {
  title: "Your reviews",
  description: "What still needs work, and the notes of all your earlier rehearsals. They stay in your browser.",
  alternates: { canonical: "/reviews" },
};

export default function ReviewsPage() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <h1>Your reviews</h1>
        <Earlier />
      </main>
      <SiteFooter />
    </>
  );
}
