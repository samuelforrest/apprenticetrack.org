"use client";

// A small JSON value kept in localStorage, shared by the browser-only tools (tracker, interview
// practice, personality results, course progress). No account and nothing sent to a server.
import { useMemo, useSyncExternalStore } from "react";

export function createLocalStore<T>(key: string, fallback: T, validate: (value: unknown) => T = (v) => v as T) {
  const event = `local-store:${key}`;

  const snapshot = () => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const parse = (raw: string | null): T => {
    if (!raw) return fallback;
    try {
      return validate(JSON.parse(raw));
    } catch {
      return fallback;
    }
  };

  const subscribe = (onChange: () => void) => {
    window.addEventListener("storage", onChange);
    window.addEventListener(event, onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener(event, onChange);
    };
  };

  const read = () => parse(snapshot());

  const write = (value: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable (private browsing, full quota); the value just isn't kept.
    }
    window.dispatchEvent(new Event(event));
  };

  const update = (fn: (current: T) => T) => write(fn(read()));

  /** The stored value, or null during pre-render and hydration. */
  function useValue(): T | null {
    // On the client, "" means nothing stored; null (server and hydration) means not known yet.
    const raw = useSyncExternalStore<string | null>(subscribe, () => snapshot() ?? "", () => null);
    return useMemo(() => (raw === null ? null : parse(raw || null)), [raw]);
  }

  return { read, write, update, useValue };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Validates a stored object of records, dropping anything malformed. */
export const recordOf =
  <T>(check: (v: unknown) => v is T) =>
  (value: unknown): Record<string, T> =>
    isRecord(value) ? Object.fromEntries(Object.entries(value).filter(([, v]) => check(v))) as Record<string, T> : {};

export { isRecord };
