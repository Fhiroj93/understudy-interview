export type Language = "javascript" | "python";
export type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };

export interface Case {
  input: readonly Json[];
  output: Json;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: "easy" | "medium";
  about: string;
  text: readonly string[];
  /** What always holds, so nobody has to guess. */
  rules: readonly string[];
  /** The name of the function in each language, and the names of what it receives. */
  entry: Record<Language, string>;
  args: readonly string[];
  examples: readonly (Case & { why?: string })[];
  /** Hidden from the visitor until they run. */
  tests: readonly Case[];
  /** One large case, so that a slow solution is noticed. It is made when needed, because it is long. */
  large?: () => Case;
  hints: readonly string[];
  solution: { idea: string; time: string; space: string } & Record<Language, string>;
}
