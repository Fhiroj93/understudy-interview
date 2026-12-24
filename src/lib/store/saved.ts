import { Store } from "./store";

/**
 * A store that also lives in this browser. Nothing leaves the device.
 * `check` looks at what was saved, because an older version of the site may have written it.
 */
export function saved<T>(key: string, initial: T, check: (value: unknown) => T | null): Store<T> {
  let value = initial;
  if (typeof window !== "undefined") {
    try {
      const text = localStorage.getItem(key);
      if (text !== null) value = check(JSON.parse(text)) ?? initial;
    } catch {
      // Private browsing can block storage, and a damaged value is of no use. Start fresh.
    }
  }
  const store = new Store<T>(value, initial);
  if (typeof window !== "undefined") {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      clearTimeout(timer);
      timer = undefined;
      try {
        if (Object.is(store.read(), initial)) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(store.read()));
      } catch {
        // The page still works, it only forgets when it is closed.
      }
    };
    // Typing changes the value with every key, so writing waits for a short break.
    store.subscribe(() => {
      timer ??= setTimeout(save, 300);
    });
    addEventListener("pagehide", () => timer !== undefined && save());
  }
  return store;
}
