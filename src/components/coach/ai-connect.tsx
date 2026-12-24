"use client";

import { useId, type FormEvent } from "react";
import { PROVIDERS } from "@/lib/ai/providers";
import type { useAiConnect } from "@/lib/ai/session";
import type { ProviderId } from "@/lib/ai/types";
import { providerName } from "./ai-store";

interface Props {
  connect: ReturnType<typeof useAiConnect>;
  onConnected: () => void;
}

/** Asks for the visitor's own key and says in plain words where it goes. */
export function AiConnect({ connect, onConnected }: Props) {
  const id = useId();
  const { provider, status, error, session, models } = connect;
  const isCustom = provider === "custom";
  const { keyUrl, label } = PROVIDERS[provider];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await connect.submit()) onConnected();
  }

  if (session) {
    return (
      <div className="ai-form">
        <p>
          <strong>Connected to {providerName(session)}.</strong> The interviewer now asks follow-up questions, and you can ask for a second opinion on every answer.
        </p>
        <label htmlFor={`${id}-choice`}>Model</label>
        {models.length > 1 ? (
          <select id={`${id}-choice`} value={session.model} onChange={(event) => connect.chooseModel(event.target.value)}>
            {!models.some((model) => model.id === session.model) && <option value={session.model}>{session.model}</option>}
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.label}
              </option>
            ))}
          </select>
        ) : (
          <input id={`${id}-choice`} value={session.model} readOnly />
        )}
        <p>
          <button type="button" className="plain" onClick={connect.disconnect}>
            Forget key
          </button>
        </p>
      </div>
    );
  }

  return (
    <form className="ai-form" onSubmit={submit} autoComplete="off">
      <label htmlFor={`${id}-provider`}>Who runs the model?</label>
      <select id={`${id}-provider`} value={provider} onChange={(event) => connect.setProvider(event.target.value as ProviderId)}>
        {Object.values(PROVIDERS).map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
      {isCustom && (
        <>
          <label htmlFor={`${id}-url`}>Address</label>
          <input id={`${id}-url`} type="url" value={connect.baseUrl} onChange={(event) => connect.setBaseUrl(event.target.value)} placeholder="https://openrouter.ai/api/v1" required />
          <label htmlFor={`${id}-model`}>Name of the model</label>
          <input id={`${id}-model`} value={connect.customModel} onChange={(event) => connect.setCustomModel(event.target.value)} spellCheck={false} />
        </>
      )}
      <p className="ai-key">
        <label htmlFor={`${id}-key`}>API key{isCustom && ", if it needs one"}</label>
        {keyUrl && (
          <a href={keyUrl} target="_blank" rel="noreferrer">
            Get one from {label.split(" ")[0]}
          </a>
        )}
      </p>
      <input id={`${id}-key`} type="password" autoComplete="off" value={connect.apiKey} onChange={(event) => connect.setApiKey(event.target.value)} required={!isCustom} aria-describedby={`${id}-truth`} />
      <label className="tick">
        <input type="checkbox" checked={connect.remember} onChange={(event) => connect.setRemember(event.target.checked)} />
        Remember until I close this tab
      </label>
      <p id={`${id}-truth`} className="aside">
        Your key goes straight from this browser to the provider. It is never sent to our server. It is gone when you reload the page, unless you tick the box.
      </p>
      {error && <p role="alert">{error.message}</p>}
      <button type="submit" className="act" disabled={status === "checking"}>
        {status === "checking" ? "Checking the key" : "Connect"}
      </button>
    </form>
  );
}
