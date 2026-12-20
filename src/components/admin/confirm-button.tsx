"use client";

/** A one-button form that asks before running a destructive server action. */
export function ConfirmButton({ action, label, confirmText }: { action: () => Promise<void>; label: string; confirmText: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(confirmText)) e.preventDefault(); }}>
      <button className="btn btn-sm">{label}</button>
    </form>
  );
}
