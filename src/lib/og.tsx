// Shared layout for generated social share images (opengraph-image.tsx files), so a link to
// any page previews in WhatsApp, iMessage, LinkedIn or Discord as a branded card.
// Everything is drawn locally: no remote logos, so builds never depend on the network.
import { ImageResponse } from "next/og";

import { site } from "@/config/site";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

// The site's dark theme (globals.css), as hex for the image renderer.
const C = {
  bg: "#0f1013",
  card: "#17181c",
  border: "#26272c",
  text: "#f2f2f5",
  muted: "#9a9ca8",
  primary: "#3b82f6",
};

export type OgFact = { label: string; value: string };

export function ogImage({
  eyebrow,
  title,
  subtitle,
  initial,
  facts = [],
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** A letter shown in a tile, standing in for a logo. */
  initial?: string;
  facts?: OgFact[];
}) {
  const long = title.length > 60;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: `radial-gradient(circle at 85% 0%, rgba(109,111,227,0.28), ${C.bg} 55%)`,
          backgroundColor: C.bg,
          color: C.text,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: C.muted }}>
          <svg width="40" height="40" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="15" fill={C.primary} />
            <g transform="translate(11.6 11.6) scale(1.7)" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.34-4.34" />
            </g>
          </svg>
          <span style={{ color: C.text, fontWeight: 600 }}>{site.name}</span>
          <span>·</span>
          <span>{eyebrow}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          {initial && (
            <div
              style={{
                width: 120,
                height: 120,
                flexShrink: 0,
                borderRadius: 28,
                background: "#ffffff",
                color: "#3f3f46",
                fontSize: 64,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {initial.toUpperCase()}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
            <div style={{ fontSize: long ? 52 : 64, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1.5, display: "flex" }}>
              {title}
            </div>
            {subtitle && <div style={{ fontSize: 34, color: C.muted, display: "flex" }}>{subtitle}</div>}
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {facts.slice(0, 3).map((f) => (
            <div
              key={f.label}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                padding: "18px 24px",
                borderRadius: 20,
                background: C.card,
                border: `1px solid ${C.border}`,
                flex: 1,
              }}
            >
              <span style={{ fontSize: 20, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5 }}>{f.label}</span>
              <span style={{ fontSize: 32, fontWeight: 600 }}>{f.value}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
