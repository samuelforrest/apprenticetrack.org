// The public MCP server behind /mcp: lets AI assistants such as Claude and ChatGPT search
// the listings and read the guides. Read-only, no sign-in, and stateless (a fresh server
// per request), so it runs as an ordinary serverless function.
import "server-only";

import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";

import { site } from "@/config/site";
import { getGuide, getGuides } from "@/lib/guides";
import { getExportedRoles } from "@/lib/export";
import { isWithin, placeNames } from "@/lib/places";
import { getRoles } from "@/lib/roles";
import { standardMarkdown } from "@/lib/agent-markdown";
import { getStandard, getStandardSummaries } from "@/lib/standards";
import { LEVELS, SECTORS } from "@/lib/taxonomy";
import { TESTS, testPath } from "@/lib/tests";
import type { Role } from "@/lib/types";

const INSTRUCTIONS = `${site.name} is a free, open-source directory of UK degree apprenticeships (Level 6 bachelor's and Level 7 master's), plus a free course and practice tests for applicants.

- Use search_roles to find apprenticeships by keyword, sector, level, location, minimum salary or closing date. For "near" a town, pass within_miles (30 is a sensible default). Closed roles are hidden unless include_closed is true.
- Use get_role for the full details of one role, including entry requirements and the description.
- Use list_filters to see valid sectors and the most common locations.
- Use list_guides and get_guide for the course lessons: advice on applying, online tests, interviews and assessment centres.
- Use search_courses and get_course to research apprenticeship courses (standards): what you'd learn (knowledge, skills and behaviours), specialisms, job titles, length, and the listed roles on each.

Always give the user the role's url and remind them to confirm details on the employer's official page (applyUrl) before applying, because listings can change.`;

/** Today's date in the UK, as YYYY-MM-DD. */
const todayUK = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());

const roleUrl = (id: string) => `${site.url}/roles/${id}`;

function summary(r: Role) {
  return {
    id: r.id,
    title: r.title,
    company: r.company,
    level: r.level,
    sectors: r.sectors,
    locations: r.locations,
    salary: r.salary,
    salaryMax: r.salaryMax,
    opens: r.opens,
    closes: r.closes,
    rolling: r.rolling,
    url: roleUrl(r.id),
  };
}

const json = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  structuredContent: data as Record<string, unknown>,
});

const READ_ONLY = { readOnlyHint: true, openWorldHint: false, idempotentHint: true } as const;

export function createServer() {
  const server = new McpServer({ name: site.name, version: "1.0.0" }, { instructions: INSTRUCTIONS });

  server.registerTool(
    "search_roles",
    {
      title: "Search degree apprenticeships",
      description:
        "Search UK degree apprenticeship listings. Every word in `query` must appear in the title, employer, sectors, locations or qualification. Results are sorted by closing date (soonest first) unless `sort` says otherwise. Page through long lists with `offset`.",
      inputSchema: z.object({
        query: z.string().optional().describe("Keywords, e.g. 'software', 'civil engineering' or 'Rolls-Royce'"),
        sector: z.enum(SECTORS).optional().describe("Only roles in this sector"),
        level: z.union([z.literal(6), z.literal(7)]).optional().describe("6 = bachelor's degree, 7 = master's degree"),
        location: z.string().optional().describe("Town, city or region, e.g. 'Manchester' or 'London'"),
        within_miles: z.number().int().min(1).max(200).optional().describe("Include roles this many miles around `location`, which must then be a UK town or city"),
        min_salary: z.number().int().min(0).optional().describe("Only roles paying at least this much a year, in pounds. Leaves out roles with no published salary"),
        closes_by: z.iso.date().optional().describe("Only roles closing on or before this date, YYYY-MM-DD"),
        include_closed: z.boolean().optional().describe("Include roles whose closing date has passed (default false)"),
        sort: z.enum(["deadline", "salary", "newest"]).optional().describe("deadline (default), salary (highest first) or newest (most recently listed)"),
        limit: z.number().int().min(1).max(50).optional().describe("Maximum results to return (default 20)"),
        offset: z.number().int().min(0).optional().describe("Results to skip, for the next page"),
      }),
      annotations: READ_ONLY,
    },
    async ({ query, sector, level, location, within_miles, min_salary, closes_by, include_closed, sort, limit, offset }) => {
      const today = todayUK();
      const terms = (query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const place = location?.toLowerCase().trim();
      const centre = within_miles && place ? placeNames.find((p) => p.toLowerCase() === place) : undefined;
      if (within_miles && !centre) {
        const text = place
          ? `"${location}" isn't a town we can measure from. Try the nearest larger town, or leave out within_miles.`
          : "within_miles needs a location to measure from.";
        return { content: [{ type: "text" as const, text }], isError: true };
      }

      const matches = getRoles().filter((r) => {
        if (!include_closed && r.closes && r.closes < today) return false;
        if (sector && !r.sectors.includes(sector)) return false;
        if (level && r.level !== level) return false;
        if (place && !r.locations.some((l) => l.toLowerCase().includes(place) || (centre && within_miles && isWithin(centre, l, within_miles)))) return false;
        if (min_salary && (r.salaryMax ?? r.salary ?? -1) < min_salary) return false;
        if (closes_by && (!r.closes || r.closes > closes_by)) return false;
        if (terms.length) {
          const haystack = [r.title, r.company, r.qualification ?? "", ...r.sectors, ...r.locations].join(" ").toLowerCase();
          if (!terms.every((t) => haystack.includes(t))) return false;
        }
        return true;
      });

      matches.sort((a, b) =>
        sort === "salary"
          ? (b.salaryMax ?? b.salary ?? -1) - (a.salaryMax ?? a.salary ?? -1)
          : sort === "newest"
            ? (b.added ?? "").localeCompare(a.added ?? "")
            : (a.closes ?? "9999").localeCompare(b.closes ?? "9999"),
      );

      const roles = matches.slice(offset ?? 0, (offset ?? 0) + (limit ?? 20)).map(summary);
      return json({ today, total: matches.length, returned: roles.length, roles });
    },
  );

  server.registerTool(
    "get_role",
    {
      title: "Get a degree apprenticeship",
      description: "Full details of one listing by its id (from search_roles): salary, dates, entry requirements, training provider and description.",
      inputSchema: z.object({ id: z.string().describe("The role id, e.g. 'accenture-software-engineering-newcastle-upon-tyne-2027'") }),
      annotations: READ_ONLY,
    },
    async ({ id }) => {
      const role = getExportedRoles().find((r) => r.id === id);
      if (!role) {
        return { content: [{ type: "text" as const, text: `No role with id "${id}". Use search_roles to find valid ids.` }], isError: true };
      }
      return json({ ...role, today: todayUK() });
    },
  );

  server.registerTool(
    "list_filters",
    {
      title: "List sectors, levels and locations",
      description: "The sectors and levels you can filter search_roles by, and the most common locations, each with a count of open roles.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () => {
      const today = todayUK();
      const open = getRoles().filter((r) => !r.closes || r.closes >= today);
      const count = (pick: (r: Role) => readonly (string | number)[]) => {
        const counts = new Map<string | number, number>();
        for (const r of open) for (const v of pick(r)) counts.set(v, (counts.get(v) ?? 0) + 1);
        return counts;
      };
      const sectors = count((r) => r.sectors);
      const locations = [...count((r) => r.locations)].sort((a, b) => b[1] - a[1]).slice(0, 40);
      return json({
        today,
        openRoles: open.length,
        sectors: SECTORS.map((s) => ({ sector: s, openRoles: sectors.get(s) ?? 0 })),
        levels: LEVELS.map((l) => ({ level: l.id, qualification: l.qualification, openRoles: open.filter((r) => r.level === l.id).length })),
        topLocations: locations.map(([location, openRoles]) => ({ location, openRoles })),
      });
    },
  );

  server.registerTool(
    "list_guides",
    {
      title: "List course lessons and practice tests",
      description: "Lessons from the free course on applying for degree apprenticeships, plus the free practice tests on the site.",
      inputSchema: z.object({}),
      annotations: READ_ONLY,
    },
    async () =>
      json({
        guides: getGuides().map((g) => ({ slug: g.slug, title: g.title, description: g.description, type: g.type, url: `${site.url}/course/${g.slug}` })),
        practiceTests: TESTS.map((t) => ({ title: t.title, category: t.category, questions: t.questions.length, url: `${site.url}${testPath(t)}` })),
        cvBuilder: `${site.url}/cv`,
      }),
  );

  server.registerTool(
    "get_guide",
    {
      title: "Read a course lesson",
      description: "The full text (Markdown) of one course lesson, by its slug from list_guides.",
      inputSchema: z.object({ slug: z.string().describe("e.g. 'video-interviews'") }),
      annotations: READ_ONLY,
    },
    async ({ slug }) => {
      const guide = getGuide(slug);
      if (!guide) {
        return { content: [{ type: "text" as const, text: `No lesson with slug "${slug}". Use list_guides to find valid slugs.` }], isError: true };
      }
      return {
        content: [{ type: "text" as const, text: `# ${guide.title}\n\n${guide.body}\n\nSource: ${site.url}/course/${guide.slug}` }],
      };
    },
  );

  server.registerTool(
    "search_courses",
    {
      title: "Search apprenticeship courses",
      description:
        "Search every Level 6 and 7 apprenticeship course (the official standards) by keyword, e.g. a job title, skill or subject. Returns each course's slug for get_course, its overview, length, specialisms and how many listed roles train towards it.",
      inputSchema: z.object({
        query: z.string().optional().describe("Words to match against course titles, job titles, keywords and specialisms, e.g. 'cyber' or 'quantity surveyor'"),
        level: z.union([z.literal(6), z.literal(7)]).optional(),
      }),
      annotations: READ_ONLY,
    },
    async ({ query, level }) => {
      const terms = (query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const courses = getStandardSummaries()
        .filter((c) => (!level || c.level === level))
        .filter((c) => {
          const haystack = [c.title, c.reference, c.route, c.overview, ...c.jobTitles, ...c.keywords, ...c.options].join(" ").toLowerCase();
          return terms.every((t) => haystack.includes(t));
        })
        .sort((a, b) => b.openRoles - a.openRoles || a.title.localeCompare(b.title))
        .slice(0, 30);
      return json({
        count: courses.length,
        courses: courses.map((c) => ({
          slug: c.slug,
          reference: c.reference,
          title: c.title,
          level: c.level,
          subjectArea: c.route,
          overview: c.overview,
          typicalMonths: c.durationMonths,
          specialisms: c.options,
          jobTitles: c.jobTitles,
          openRoles: c.openRoles,
          url: `${site.url}/courses/${c.slug}`,
        })),
      });
    },
  );

  server.registerTool(
    "get_course",
    {
      title: "Get an apprenticeship course",
      description:
        "Everything about one course by its slug (from search_courses), as Markdown: the job, duties, every knowledge, skill and behaviour (KSB) with its specialism, professional recognition, open roles and universities.",
      inputSchema: z.object({ slug: z.string().describe("e.g. 'digital-and-technology-solutions-professional'") }),
      annotations: READ_ONLY,
    },
    async ({ slug }) => {
      const course = getStandard(slug);
      if (!course) {
        return { content: [{ type: "text" as const, text: `No course with slug "${slug}". Use search_courses to find valid slugs.` }], isError: true };
      }
      return { content: [{ type: "text" as const, text: standardMarkdown(course) }] };
    },
  );

  return server;
}
