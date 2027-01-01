// Where a listing's details came from, so pages never claim a check that didn't happen.

const JOB_BOARDS: Record<string, string> = {
  "gradcracker.com": "Gradcracker",
  "higherin.com": "Higherin",
};

export type Source = {
  kind: "employer" | "govuk" | "job-board";
  /** Link text, e.g. "Advert on Gradcracker". */
  label: string;
  /** Completes "Last checked against …". */
  checkedAgainst: string;
};

export function sourceOf(url: string): Source {
  const host = new URL(url).hostname.replace(/^www\./, "");
  const board = JOB_BOARDS[host];
  if (board) return { kind: "job-board", label: `Advert on ${board}`, checkedAgainst: `the employer's advert on ${board}` };
  if (host === "findapprenticeship.service.gov.uk") {
    return { kind: "govuk", label: "Official advert on GOV.UK", checkedAgainst: "the official GOV.UK advert" };
  }
  return { kind: "employer", label: "Employer's page", checkedAgainst: "the employer's site" };
}
