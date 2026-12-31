"use client";
import { useSyncExternalStore } from "react";

const key = "dev-computer-compare";
const eventName = "dev-computer-compare-change";
const empty = "[]";
function snapshot() {
  try { return window.localStorage.getItem(key) || empty; } catch { return empty; }
}
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(eventName, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(eventName, listener);
  };
}
function parse(raw: string): string[] {
  try {
    const ids = JSON.parse(raw);
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string").slice(0, 3) : [];
  } catch { return []; }
}
export function useCompare() {
  return parse(useSyncExternalStore(subscribe, snapshot, () => empty));
}
export function setCompare(ids: string[]) {
  try { window.localStorage.setItem(key, JSON.stringify([...new Set(ids)].slice(0, 3))); } catch { return; }
  window.dispatchEvent(new Event(eventName));
}
export function toggleCompare(id: string) {
  const ids = parse(snapshot());
  if (ids.includes(id)) setCompare(ids.filter(x => x !== id));
  else if (ids.length < 3) setCompare([...ids, id]);
}
