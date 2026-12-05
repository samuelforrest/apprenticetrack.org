"use client";

// Application tracking for saved roles: a stage and private notes per role, kept in this browser.
import { createLocalStore, isRecord, recordOf } from "@/lib/local-store";

export const STAGES = [
  { id: "interested", label: "Interested" },
  { id: "applying", label: "Writing application" },
  { id: "applied", label: "Applied" },
  { id: "tests", label: "Online tests" },
  { id: "interview", label: "Interview" },
  { id: "assessment", label: "Assessment centre" },
  { id: "offer", label: "Offer" },
  { id: "unsuccessful", label: "Unsuccessful" },
  { id: "withdrawn", label: "Withdrawn" },
] as const;

export type Stage = (typeof STAGES)[number]["id"];

export type Tracked = { stage: Stage; notes: string; updated: string };

const isStage = (v: unknown): v is Stage => STAGES.some((s) => s.id === v);
const isTracked = (v: unknown): v is Tracked =>
  isRecord(v) && isStage(v.stage) && typeof v.notes === "string" && typeof v.updated === "string";

const store = createLocalStore<Record<string, Tracked>>("roles:tracker:v1", {}, recordOf(isTracked));

export const useTracker = store.useValue;

export const stageLabel = (stage: Stage) => STAGES.find((s) => s.id === stage)!.label;

/** Stages that mean the application is finished, one way or another. */
export const isFinished = (stage: Stage) => stage === "offer" || stage === "unsuccessful" || stage === "withdrawn";

export function setStage(id: string, stage: Stage) {
  store.update((all) => ({
    ...all,
    [id]: { stage, notes: all[id]?.notes ?? "", updated: new Date().toISOString() },
  }));
}

export function setNotes(id: string, notes: string) {
  store.update((all) => ({
    ...all,
    [id]: { stage: all[id]?.stage ?? "interested", notes, updated: new Date().toISOString() },
  }));
}

export function forget(id: string) {
  store.update((all) => {
    const next = { ...all };
    delete next[id];
    return next;
  });
}

export function clearTracker() {
  store.write({});
}
