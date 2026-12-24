import { PROVIDERS } from "@/lib/ai/providers";
import type { AiConfig } from "@/lib/ai/types";
import { Store } from "@/lib/store/store";

/** Which AI window is open. Buttons in different places open the same one. */
export const aiWindow = new Store<"connect" | "resume" | null>(null);

/** The name people know. For an address of their own, that is the address. */
export function providerName(config: AiConfig): string {
  if (config.provider !== "custom") return PROVIDERS[config.provider].label;
  try {
    return new URL(config.baseUrl ?? "").host;
  } catch {
    return "your own server";
  }
}
