"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * Use this instead of next/link. By default Next.js prefetches every link that scrolls into view,
 * and each prefetch uses up Vercel's ISR read allowance: scrolling the roles list fetched hundreds
 * of pages nobody opened. This only prefetches a link once someone points at it.
 */
export default function Link({ onMouseEnter, ...props }: Omit<ComponentProps<typeof NextLink>, "prefetch">) {
  const [active, setActive] = useState(false);
  return (
    <NextLink
      {...props}
      prefetch={active ? null : false}
      onMouseEnter={(event) => {
        setActive(true);
        onMouseEnter?.(event);
      }}
    />
  );
}
