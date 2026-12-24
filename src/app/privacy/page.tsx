import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Your answers stay in your browser. What happens when you speak, when you add your own AI, and when you run code.",
  alternates: { canonical: "/privacy" },
};

/** Set like the script of a play, because that is what people read in a theatre. */
const LINES: readonly { ask: string; answer: ReactNode }[] = [
  { ask: "Who reads my answers?", answer: "Nobody. The rules that read them run in your own browser. There is no account, and we have no database." },
  {
    ask: "And when I speak?",
    answer:
      "Nothing listens until you press “Speak”. Then your browser turns the sound into text. Chrome sends the sound to Google for that, Edge to Microsoft and Safari to Apple. We never get it. The light on the stage follows how loud you are. It measures, and it records nothing. If you let the questions be read aloud, your browser does the reading, and some of its voices work online.",
  },
  {
    ask: "What do you keep?",
    answer: (
      <>
        We keep nothing. Your browser keeps your last thirty rehearsals and your settings, so that you can see your weak topics. You can delete them on the page with <Link href="/reviews">your reviews</Link>.
      </>
    ),
  },
  {
    ask: "What changes if I add an AI?",
    answer:
      "Your browser then sends the question and your answer straight to the company you chose, with your own key. If you ask for questions about your résumé, its text goes there too, without your name and contact lines as far as the program can find them. From there on, the rules of that company count, so read them first. The key stays in the open tab. It is gone when you reload, or when you close the tab if you ticked “Remember”. “Forget key” removes it at once.",
  },
  { ask: "And the code I write?", answer: "It runs in your browser, in a closed room without internet. If you choose Python, your browser gets it from the jsDelivr network, which sees your IP address the way every web server does." },
  { ask: "Cookies? Tracking?", answer: "None. No analytics and no adverts either." },
  {
    ask: "Who else is in the building?",
    answer: (
      <>
        Vercel hosts this site. Like every web host, it sees technical data such as your IP address when your browser asks for a page. We do not use it. The code is public, so you can <a href={site.repo}>check all of this</a>. If something is unclear, <a href={`mailto:${site.author.email}`}>write to us</a>.
      </>
    ),
  },
];

export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <h1>What happens to your words</h1>
        <dl className="script">
          {LINES.map(({ ask, answer }) => (
            <div key={ask}>
              <dt>
                <span>Visitor</span> {ask}
              </dt>
              <dd>
                <span>Understudy</span> {answer}
              </dd>
            </div>
          ))}
        </dl>
      </main>
      <SiteFooter />
    </>
  );
}
