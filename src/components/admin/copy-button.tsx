"use client";
import { useState } from "react";

export function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="btn btn-sm" onClick={async () => {
      const value = text.startsWith("/") ? `${window.location.origin}${text}` : text;
      try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500); } catch { window.prompt("Copy this link:", value); }
    }}>{done ? "Copied" : label}</button>
  );
}
