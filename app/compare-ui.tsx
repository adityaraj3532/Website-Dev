"use client";
import { Columns3, X } from "lucide-react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCompare, setCompare, toggleCompare } from "./compare-store";
import { useStore } from "./live";

export function CompareButton({ id }: { id: string }) {
  const ids = useCompare();
  const selected = ids.includes(id);
  return (
    <button type="button" className="compare-button" aria-pressed={selected}
      disabled={!selected && ids.length >= 3}
      title={!selected && ids.length >= 3 ? "Remove a product to compare another" : undefined}
      onClick={() => toggleCompare(id)}>
      {selected ? <X size={16} /> : <Columns3 size={16} />}
      {selected ? "Remove from compare" : "Compare"}
    </button>
  );
}

export function CompareTray() {
  const ids = useCompare();
  const { p, ready } = useStore();
  const path = usePathname();
  const selection = ids.join(",");
  useEffect(() => {
    if (!ready) return;
    const current = selection ? selection.split(",") : [];
    const available = current.filter(id => p.some(item => item.id === id && item.published !== false));
    if (available.length !== current.length) setCompare(available);
  }, [ready, p, selection]);
  if (!ids.length || path.startsWith("/admin")) return null;
  return (
    <aside className="compare-tray" aria-label="Product comparison">
      <div><b>Compare products</b><small>{ids.length} of 3 selected</small></div>
      <div className="compare-tray-actions">
        <button type="button" onClick={() => setCompare([])}>Clear</button>
        <a className="btn" href="/compare/">View comparison</a>
      </div>
      <span className="sr-only">{ids.map(id => p.find(item => item.id === id)?.name || "Product").join(", ")}</span>
    </aside>
  );
}
