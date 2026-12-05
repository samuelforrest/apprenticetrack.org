"use client";

import { BellIcon, CalendarIcon, CheckIcon, LinkIcon, RssIcon } from "lucide-react";
import { useState } from "react";

import { copyText } from "@/components/ai/copy-button";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { site } from "@/config/site";
import { describeFilters, filtersToQuery, type RoleFilters } from "@/lib/filter";

/**
 * "Get alerts" for the current search, without an account: a calendar feed of deadlines that
 * calendar apps keep in sync, or an RSS feed of new roles. Both are built from the URL alone.
 */
export function AlertsMenu({ filters }: { filters: RoleFilters }) {
  const [copied, setCopied] = useState(false);
  const query = filtersToQuery(filters);
  const suffix = query ? `?${query}` : "";
  const calendarUrl = `${site.url}/calendar.ics${suffix}`;
  const webcalUrl = calendarUrl.replace(/^https?:/, "webcal:");
  const googleUrl = `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcalUrl)}`;
  const rssUrl = `${site.url}/feed.xml${suffix}`;

  return (
    <DropdownMenu onOpenChange={(open) => !open && setCopied(false)}>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
        <BellIcon data-icon="inline-start" />
        Get alerts
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="space-y-1 py-2">
            <span className="block text-foreground">{describeFilters(filters)}</span>
            <span className="block font-normal">
              New roles and deadlines appear on their own. No account or email needed.
            </span>
          </DropdownMenuLabel>
          <DropdownMenuItem render={<a href={googleUrl} target="_blank" rel="noopener noreferrer" />}>
            <CalendarIcon />
            Add to Google Calendar
          </DropdownMenuItem>
          <DropdownMenuItem render={<a href={webcalUrl} />}>
            <CalendarIcon />
            Add to Apple or Outlook calendar
          </DropdownMenuItem>
          <DropdownMenuItem render={<a href={rssUrl} target="_blank" rel="noopener noreferrer" />}>
            <RssIcon />
            RSS feed of new roles
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem closeOnClick={false} onClick={async () => setCopied(await copyText(calendarUrl))}>
          {copied ? <CheckIcon /> : <LinkIcon />}
          {copied ? "Calendar link copied" : "Copy calendar link"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
