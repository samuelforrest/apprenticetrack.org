import type { Role } from "@/lib/types";

export const role = (o: Partial<Role> = {}): Role => ({
  id: "acme-engineer-derby-2027", file: "", title: "Engineer", company: "Acme", companyWebsite: null, logoUrl: null,
  level: 6, sectors: ["Engineering"], locations: ["Derby"], workPattern: null, salary: 24000, salaryMax: null,
  salaryNote: null, duration: null, eligibility: null, qualification: null, trainingProvider: null, visaSponsorship: null,
  opens: null, closes: "2027-02-01", rolling: false, starts: null, applyUrl: "https://example.com", sourceUrl: "https://example.com",
  added: "2026-12-01", lastVerified: "2026-12-20", description: "## Facts\n\n- **Pay:** good", ...o,
});
