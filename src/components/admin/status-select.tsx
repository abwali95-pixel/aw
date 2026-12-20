"use client";
import { useTransition } from "react";

export function StatusSelect<T extends string>({ value, options, action }: { value: T; options: T[]; action: (v: T) => Promise<void> }) {
  const [pending, start] = useTransition();
  return (
    <select className="input" style={{ minHeight: 40, width: "auto" }} defaultValue={value} disabled={pending} aria-label="Status"
      onChange={(e) => start(() => action(e.target.value as T))}>
      {options.map((o) => <option key={o} value={o}>{o.toLowerCase()}</option>)}
    </select>
  );
}
