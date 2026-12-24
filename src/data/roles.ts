import type { TopicId } from "./topics";

export interface Role {
  id: string;
  /** Two lines, because that is how the name is printed on the curtain. */
  name: readonly [string, string];
  group: "Build" | "Data" | "Business and people";
  /** What the technical round asks about, most important first. */
  topics: readonly TopicId[];
  /** Has a coding round. */
  codes: boolean;
}

/** To add a role, add a line. The questions come from the topics. */
export const ROLES = [
  { id: "software-engineer", name: ["Software", "engineer"], group: "Build", topics: ["data-structures", "programming", "databases", "systems"], codes: true },
  { id: "frontend-developer", name: ["Frontend", "developer"], group: "Build", topics: ["javascript", "web", "programming"], codes: true },
  { id: "backend-developer", name: ["Backend", "developer"], group: "Build", topics: ["backend", "databases", "systems", "programming"], codes: true },
  { id: "devops-engineer", name: ["DevOps", "engineer"], group: "Build", topics: ["devops", "systems", "backend"], codes: true },
  { id: "software-tester", name: ["Software", "tester"], group: "Build", topics: ["testing", "databases"], codes: true },
  { id: "product-designer", name: ["Product", "designer"], group: "Build", topics: ["design"], codes: false },
  { id: "data-analyst", name: ["Data", "analyst"], group: "Data", topics: ["analysis", "databases"], codes: true },
  { id: "data-scientist", name: ["Data", "scientist"], group: "Data", topics: ["machine-learning", "analysis", "databases"], codes: true },
  { id: "business-analyst", name: ["Business", "analyst"], group: "Data", topics: ["business", "analysis"], codes: false },
  { id: "digital-marketer", name: ["Digital", "marketer"], group: "Business and people", topics: ["marketing"], codes: false },
  { id: "sales-executive", name: ["Sales", "executive"], group: "Business and people", topics: ["sales"], codes: false },
  { id: "hr-executive", name: ["HR", "executive"], group: "Business and people", topics: ["people"], codes: false },
] as const satisfies readonly Role[];

export type RoleId = (typeof ROLES)[number]["id"];

export const roleOf = (id: string): Role => ROLES.find((role) => role.id === id) ?? ROLES[0];
export const roleName = (id: string) => roleOf(id).name.join(" ");
