"use client";

// The shortlist of saved roles, kept in the browser's localStorage like practice scores:
// no account, nothing sent to a server. Stored as role ids, newest first.
import { useMemo, useSyncExternalStore } from "react";

const KEY = "roles:saved:v1";
const EVENT = "roles:saved";

const read = () => parse(snapshot());

function write(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Storage can be unavailable (private browsing, full quota); the list just isn't kept.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function toggleSaved(id: string) {
  const ids = read();
  write(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]);
}

export function removeSaved(id: string) {
  write(read().filter((x) => x !== id));
}

/** Adds ids (e.g. from a shared link) without dropping any already saved. */
export function addSaved(ids: string[]) {
  const current = read();
  write([...ids.filter((id) => !current.includes(id)), ...current]);
}

export function clearSaved() {
  write([]);
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

// The raw string is a stable snapshot between changes.
const snapshot = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};

function parse(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Saved role ids, or null during pre-render and hydration. */
export function useSaved(): string[] | null {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => (raw === null ? null : parse(raw)), [raw]);
}
