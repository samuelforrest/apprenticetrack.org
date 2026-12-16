"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

type Item = { id?: string; text: string; options: number[] };

const SECTIONS = [
  { key: "duties", title: "What you'll do at work", hint: "The duties of the job you're training for." },
  { key: "knowledge", title: "What you'll learn", hint: "Knowledge you'll be assessed on." },
  { key: "skills", title: "Skills you'll build", hint: "Things you'll be able to do by the end." },
  { key: "behaviours", title: "How you'll be expected to work", hint: "Behaviours employers look for, at interview and on the job." },
] as const;

/**
 * The standard's duties, knowledge, skills and behaviours (KSBs). When a course has specialisms,
 * choosing one shows the core content plus that specialism's, so you see the course you'd do.
 */
export function KsbExplorer({
  options,
  duties,
  knowledge,
  skills,
  behaviours,
}: {
  options: string[];
  duties: Item[];
  knowledge: Item[];
  skills: Item[];
  behaviours: Item[];
}) {
  // 0: everything; n: core plus specialism n.
  const [choice, setChoice] = useState(0);
  const lists = { duties, knowledge, skills, behaviours };
  const shown = (items: Item[]) => (choice === 0 ? items : items.filter((i) => i.options.length === 0 || i.options.includes(choice)));

  return (
    <div className="space-y-5">
      {options.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Choose a specialism to see what you&apos;d cover</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Specialism">
            {["All specialisms", ...options].map((label, i) => (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={choice === i}
                onClick={() => setChoice(i)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  choice === i ? "border-brand bg-brand/10 text-foreground" : "text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {SECTIONS.map(({ key, title, hint }, sectionIndex) => {
        const items = shown(lists[key]);
        if (items.length === 0) return null;
        return (
          <Card className="gap-0 py-0" key={key}><details open={sectionIndex < 2} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="font-semibold">{title}</span>{" "}
                <span className="text-sm text-muted-foreground">({items.length})</span>
                <span className="block text-sm text-muted-foreground">{hint}</span>
              </span>
              <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <ul className="space-y-2.5 border-t px-4 py-4 text-sm">
              {items.map((item, i) => (
                <li key={item.id ?? i} className="flex gap-3">
                  {item.id && <span className="w-8 shrink-0 font-mono text-xs leading-5 text-muted-foreground">{item.id}</span>}
                  <span className="min-w-0 leading-5">
                    {item.text}
                    {choice === 0 && item.options.length > 0 && (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        Specialism: {item.options.map((o) => options[o - 1]).filter(Boolean).join(", ")}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </details></Card>
        );
      })}
    </div>
  );
}
