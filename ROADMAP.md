# Roadmap

Order matters: each step should be pulling its weight before the next starts.

## Now: launch

- [x] Import every live degree apprenticeship from GOV.UK (232 listings)
- [ ] Add employers who only recruit on their own sites (PwC, Deloitte, KPMG, BAE, Rolls-Royce…)
- [x] Choose the final name and domain: ApprenticeTrack (apprenticetrack.org)
- [ ] Deploy (Vercel or any static-friendly host) and submit the sitemap to Google Search Console
- [x] Add privacy-friendly analytics (PostHog, EU-hosted; cookieless page views, with session replay on browsing pages only if cookies are accepted)

## Next: keep data fresh

- [x] Daily GOV.UK import that opens a pull request, and an issue listing undated roles not checked for 30 days ([freshness.yml](.github/workflows/freshness.yml))
- [ ] Check the roles sourced from Gradcracker and Higherin against the employers' own pages
- [ ] Link checker for `apply_url` / `source_url` in CI

## Later: only once students are coming back

- [ ] Employer profiles and clearly labelled featured listings (the revenue model; see About)
- [x] CV check (rule-based, in the browser) and cover letter builder with checks
- [ ] AI-written CV and interview feedback, rate-limited, with a cost model worked out first (today the career coach hands off to the user's own assistant)
- [x] Application tracker, kept in the browser (no accounts)
- [ ] Email alerts for saved searches (needs a mailing service and a privacy review)
