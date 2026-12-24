"use client";

import { site } from "@/config/site";

/** Shown when a part of the site stops working. Answers are saved in the browser as the visitor writes, so they are still there. */
export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="page lost">
      <h1>The curtain got stuck.</h1>
      <p className="lead">Something here stopped working. Your answers are saved in this browser. Trying again often helps. If it does not, please tell us what you did just before.</p>
      <p className="doors">
        <button type="button" className="act" onClick={retry}>
          Try again
        </button>
        <a className="plain" href={`${site.repo}/issues`}>
          Report a problem
        </a>
      </p>
    </main>
  );
}
