"use client";

import { useEffect, useState } from "react";

const command = "npx @dovindustries/standards setup";

export function SetupCommand() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const reset = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(reset);
  }, [message]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setMessage("Copied");
    } catch {
      setMessage("Select the command to copy it manually.");
    }
  }

  return <div className="setup-command">
    <code>{command}</code>
    <button type="button" onClick={copy} aria-label="Copy setup command">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="7" y="7" width="10" height="11" rx="2" />
        <path d="M4 13H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1" />
      </svg>
    </button>
    <span role="status">{message}</span>
  </div>;
}
