import type { ReadDocument } from "../documents/read-document";
import { parseResume } from "../resume/parse";

/** The part of a résumé that questions are made of. Name, phone, email and address stay in this browser. */
export function withoutContact(document: ReadDocument): string {
  const { experience, projects, education, skills, listedSkills } = parseResume(document);
  const entry = (item: { title?: string | null; organisation?: string | null; bullets: readonly string[] }) => [[item.title, item.organisation].filter(Boolean).join(", "), ...item.bullets.map((bullet) => `- ${bullet}`)].join("\n");
  const part = (name: string, items: readonly { title?: string | null; organisation?: string | null; bullets: readonly string[] }[]) => (items.length ? `${name}\n${items.map(entry).join("\n")}` : "");
  const text = [part("Work", experience), part("Projects", projects), part("Education", education), `Skills\n${[...new Set([...listedSkills, ...skills])].join(", ")}`].filter(Boolean).join("\n\n");
  // When the parts could not be found, use the plain text without lines that look like contact details.
  if (experience.length + projects.length === 0) {
    return document.text
      .split("\n")
      .slice(1)
      .filter((line) => !/@|https?:|linkedin|github\.com|\+?\d[\d\s()-]{8,}/i.test(line))
      .join("\n");
  }
  return text;
}
