import { easy } from "./easy";
import { medium } from "./medium";
import type { Language, Problem } from "./types";

export type * from "./types";

export const PROBLEMS: readonly Problem[] = [...easy, ...medium];

/** What stands in the editor at the start. */
export function starterCode(problem: Problem, language: Language): string {
  const args = problem.args.join(", ");
  return language === "javascript" ? `function ${problem.entry.javascript}(${args}) {\n  // Write your answer here.\n}\n` : `def ${problem.entry.python}(${args}):\n    # Write your answer here.\n    pass\n`;
}
