"use client";
/* eslint-disable @next/next/no-img-element -- admin-uploaded photo can live on any storage host */
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Silhouette } from "@/components/site/portrait";
import { ContactForm, type ContactLabels } from "@/components/site/contact-form";

export type OrbitNode =
  | { kind: "ask"; id: string; icon: string; label: string; code: string; prompt: string }
  | { kind: "link"; id: string; icon: string; label: string; href: string };

/**
 * The Contact Orbit, after the live site: the photo sits at the centre, crimson spokes run to round nodes.
 * Filled nodes open an enquiry drawer for that topic; outlined nodes are direct channels.
 * By design, no name or monogram appears inside the orbit.
 */
export function ContactOrbit({ nodes, photoUrl, photoAlt, locale, labels, closeLabel }: {
  nodes: OrbitNode[]; photoUrl: string | null; photoAlt: string; locale: string; labels: ContactLabels; closeLabel: string;
}) {
  const [open, setOpen] = useState<Extract<OrbitNode, { kind: "ask" }> | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const count = Math.max(nodes.length, 1);
  const points = nodes.map((_, i) => {
    const angle = -Math.PI / 2 + (i / count) * Math.PI * 2;
    return { x: 50 + 40 * Math.cos(angle), y: 50 + 40 * Math.sin(angle) };
  });

  return (
    <>
      <div className="orbit">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="40" className="ring" />
          <circle cx="50" cy="50" r="26" className="ring" strokeDasharray="0.8 1.6" />
          {points.map((p, i) => {
            const dx = p.x - 50, dy = p.y - 50, len = Math.hypot(dx, dy);
            return <line key={i} className="spoke" x1={50 + (dx / len) * 15} y1={50 + (dy / len) * 15} x2={p.x - (dx / len) * 5.5} y2={p.y - (dy / len) * 5.5} />;
          })}
        </svg>
        <div className="center"><div>{photoUrl ? <img src={photoUrl} alt={photoAlt} /> : <Silhouette />}</div></div>
        {nodes.map((node, i) => {
          const style = { left: `${points[i].x}%`, top: `${points[i].y}%` };
          return node.kind === "ask" ? (
            <button key={node.id} type="button" className="node ask" style={style} onClick={() => setOpen(node)} aria-label={node.label}>
              <Icon name={node.icon} /><span className="tip">{node.label}</span>
            </button>
          ) : (
            <a key={node.id} className="node" style={style} href={node.href} aria-label={node.label} target={node.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
              <Icon name={node.icon} /><span className="tip">{node.label}</span>
            </a>
          );
        })}
      </div>
      <div className="orbit-legend">
        {nodes.filter((n): n is Extract<OrbitNode, { kind: "ask" }> => n.kind === "ask").map((n) => (
          <button key={n.id} type="button" className="btn btn-sm" onClick={() => setOpen(n)}><Icon name={n.icon} />{n.label}</button>
        ))}
      </div>
      {open ? (
        <>
          <button type="button" className="drawer-backdrop" aria-label={closeLabel} onClick={() => setOpen(null)} />
          <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
            <div className="flex items-center justify-between gap-3">
              <h2 id="drawer-title" className="text-2xl">{open.label}</h2>
              <button ref={closeRef} type="button" className="btn btn-sm" onClick={() => setOpen(null)}>{closeLabel}</button>
            </div>
            <ContactForm key={open.code} locale={locale} category={open.code} prompt={open.prompt} labels={labels} idPrefix="drawer" />
          </div>
        </>
      ) : null}
    </>
  );
}
