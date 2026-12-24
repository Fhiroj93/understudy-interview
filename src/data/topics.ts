/** Every question belongs to one topic. The reviews page adds up how you did in each of them. */
export const TOPICS = {
  "about-you": { name: "Talking about yourself", round: "hr" },
  motivation: { name: "Why this job", round: "hr" },
  "people-stories": { name: "Stories about working with people", round: "hr" },
  "trouble-stories": { name: "Stories about problems and pressure", round: "hr" },
  terms: { name: "Salary, notice and other facts", round: "hr" },
  programming: { name: "Programming and object-oriented design", round: "technical" },
  "data-structures": { name: "Data structures and algorithms", round: "technical" },
  databases: { name: "Databases and SQL", round: "technical" },
  systems: { name: "Operating systems and networks", round: "technical" },
  javascript: { name: "JavaScript", round: "technical" },
  web: { name: "HTML, CSS and React", round: "technical" },
  backend: { name: "APIs and backend", round: "technical" },
  devops: { name: "DevOps and Git", round: "technical" },
  testing: { name: "Testing", round: "technical" },
  analysis: { name: "Statistics and data analysis", round: "technical" },
  "machine-learning": { name: "Machine learning and AI", round: "technical" },
  business: { name: "Business analysis", round: "technical" },
  design: { name: "Design", round: "technical" },
  marketing: { name: "Marketing", round: "technical" },
  sales: { name: "Selling and customers", round: "technical" },
  people: { name: "The work of HR", round: "technical" },
  coding: { name: "Coding problems", round: "coding" },
  resume: { name: "Your own résumé", round: "hr" },
} as const satisfies Record<string, { name: string; round: "hr" | "technical" | "coding" }>;

export type TopicId = keyof typeof TOPICS;
export const HR_TOPICS: readonly TopicId[] = ["about-you", "motivation", "people-stories", "trouble-stories", "terms"];
