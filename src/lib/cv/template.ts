import type { Cv, CvEntry, CvSection } from "@/lib/cv/types";

// An example of a strong school-leaver CV for a degree apprenticeship, following UK careers advice:
// one page, a short tailored personal statement, education and skills near the top, plain single-column
// layout for applicant tracking systems, and no photo, date of birth or references. Everyone and every
// organisation in it is fictional.
export const exampleCv: Cv = {
  version: 1,
  name: "Alex Morgan",
  headline: "A level student applying for software engineering degree apprenticeships",
  email: "alex.morgan@example.com",
  phone: "07700 900123",
  location: "Leeds",
  links: "linkedin.com/in/alex-morgan-example",
  sections: [
    {
      id: "profile",
      kind: "text",
      title: "Personal statement",
      hint: "3 to 4 sentences (50 to 150 words): who you are, what you offer and the role you want. Rewrite it for every application.",
      body: "Motivated A level student studying Maths, Computer Science and Physics, applying for a software engineering degree apprenticeship. I built and maintain the fixtures website for my local football club, and I enjoy turning real problems into working code. My part-time job has taught me to work reliably in a team and stay calm under pressure. I'm keen to learn from experienced engineers while completing my degree.",
    },
    {
      id: "education",
      kind: "entries",
      title: "Education",
      hint: "Most recent first. Include predicted grades, and put subjects relevant to the role first.",
      entries: [
        {
          id: "edu-1",
          title: "A levels: Maths (predicted A), Computer Science (predicted A), Physics (predicted B)",
          organisation: "Northfield Sixth Form College",
          location: "Leeds",
          dates: "Sep 2025 – Jun 2027",
          bullets: "Extended Project Qualification on how recommendation algorithms work (predicted A*)",
        },
        {
          id: "edu-2",
          title: "GCSEs: 9 subjects at grades 9 to 6, including Maths (9) and English Language (7)",
          organisation: "Northfield Academy",
          location: "Leeds",
          dates: "Sep 2020 – Jun 2025",
          bullets: "",
        },
      ],
    },
    {
      id: "experience",
      kind: "entries",
      title: "Work experience",
      hint: "Part-time jobs, placements and volunteering all count. Start bullets with an action verb and use numbers where you can.",
      entries: [
        {
          id: "exp-1",
          title: "Customer Assistant (part-time)",
          organisation: "Greenway Supermarket",
          location: "Leeds",
          dates: "Jun 2024 – Present",
          bullets:
            "Serve over 100 customers a shift on the tills and customer service desk\nTrained three new starters on the till system\nTrusted to cash up and help close the store on weekend shifts",
        },
        {
          id: "exp-2",
          title: "Work experience placement",
          organisation: "Northern Software Ltd",
          location: "Leeds",
          dates: "Jul 2025 (1 week)",
          bullets:
            "Shadowed a development team in sprint planning and daily stand-ups\nWrote and tested a Python script that tidied up spreadsheet data for the support team",
        },
      ],
    },
    {
      id: "projects",
      kind: "entries",
      title: "Projects",
      hint: "Optional, but powerful for technical roles: things you've built, made or organised yourself.",
      entries: [
        {
          id: "proj-1",
          title: "Football club fixtures website",
          organisation: "Personal project",
          location: "",
          dates: "2024 – Present",
          bullets:
            "Built a mobile-friendly website with HTML, CSS and JavaScript, used by over 200 club members\nAdded a results page that updates automatically from a shared spreadsheet",
        },
      ],
    },
    {
      id: "skills",
      kind: "list",
      title: "Skills",
      hint: "Group your skills and be specific: “Excel (formulas and charts)” beats “good with computers”.",
      items:
        "Programming: Python, JavaScript, HTML and CSS\nSoftware: Excel (formulas and charts), Google Workspace\nCommunication: confident with customers and presenting to my class\nLanguages: Spanish (conversational)",
    },
    {
      id: "achievements",
      kind: "list",
      title: "Achievements and interests",
      hint: "Choose things that show responsibility, commitment or teamwork. Leave out generic interests like “socialising”.",
      items:
        "Captain of the college under-18 football team, organising training for 15 players\nSilver Duke of Edinburgh’s Award\nVolunteer helper at a primary school coding club every fortnight",
    },
  ],
};

export function newEntry(): CvEntry {
  return { id: newId(), title: "", organisation: "", location: "", dates: "", bullets: "" };
}

export const newId = () => Math.random().toString(36).slice(2, 10);

/** Starting points offered by "Add section". */
export const SECTION_PRESETS: { label: string; make: () => CvSection }[] = [
  { label: "Volunteering", make: () => ({ id: newId(), kind: "entries", title: "Volunteering", entries: [newEntry()] }) },
  { label: "Projects", make: () => ({ id: newId(), kind: "entries", title: "Projects", entries: [newEntry()] }) },
  { label: "Certificates", make: () => ({ id: newId(), kind: "list", title: "Certificates and courses", items: "" }) },
  { label: "Bullet list", make: () => ({ id: newId(), kind: "list", title: "New section", items: "" }) },
  { label: "Paragraph", make: () => ({ id: newId(), kind: "text", title: "New section", body: "" }) },
];

// More starting points, for the most common degree apprenticeship routes. Everyone is fictional.
const engineeringCv: Cv = {
  version: 1,
  name: "Priya Shah",
  headline: "A level student applying for mechanical and civil engineering degree apprenticeships",
  email: "priya.shah@example.com",
  phone: "07700 900456",
  location: "Bristol",
  links: "",
  sections: [
    {
      id: "profile",
      kind: "text",
      title: "Personal statement",
      hint: exampleCv.sections[0].hint,
      body: "Practical, curious A level student studying Maths, Physics and Design Technology, applying for an engineering degree apprenticeship. I led my school's Formula Student-style electric kart project and enjoy taking an idea from sketch to working prototype. Weekend work in a busy café has taught me to stay organised under pressure. I want to learn from experienced engineers on real projects while earning a degree.",
    },
    {
      id: "education",
      kind: "entries",
      title: "Education",
      hint: exampleCv.sections[1].hint,
      entries: [
        {
          id: "edu-1",
          title: "A levels: Maths (predicted A), Physics (predicted A), Design Technology (predicted B)",
          organisation: "Riverside Sixth Form",
          location: "Bristol",
          dates: "Sep 2025 – Jun 2027",
          bullets: "",
        },
        {
          id: "edu-2",
          title: "GCSEs: 8 subjects at grades 9 to 5, including Maths (8), English Language (6) and Combined Science (8-8)",
          organisation: "Riverside School",
          location: "Bristol",
          dates: "Sep 2020 – Jun 2025",
          bullets: "",
        },
      ],
    },
    {
      id: "projects",
      kind: "entries",
      title: "Engineering projects",
      hint: "For engineering roles, projects are often your strongest evidence. Say what you designed, made and tested.",
      entries: [
        {
          id: "proj-1",
          title: "Team lead, electric kart project",
          organisation: "Riverside Sixth Form",
          location: "",
          dates: "Sep 2025 – Present",
          bullets:
            "Led a team of 6 to design and build an electric go-kart for a regional schools competition\nModelled the chassis in CAD and tested 3 steering designs before choosing the final one\nRaised £400 in sponsorship from two local businesses",
        },
      ],
    },
    {
      id: "experience",
      kind: "entries",
      title: "Work experience",
      hint: exampleCv.sections[2].hint,
      entries: [
        {
          id: "exp-1",
          title: "Café Assistant (part-time)",
          organisation: "The Harbour Café",
          location: "Bristol",
          dates: "Mar 2024 – Present",
          bullets: "Serve up to 150 customers on busy weekend shifts\nTrained 2 new staff on the coffee machine and food safety checks",
        },
        {
          id: "exp-2",
          title: "Work experience placement",
          organisation: "Westgate Civil Engineering",
          location: "Bristol",
          dates: "Jul 2025 (2 weeks)",
          bullets: "Visited 3 live construction sites with a site engineer\nChecked survey measurements against drawings and reported 2 discrepancies",
        },
      ],
    },
    {
      id: "skills",
      kind: "list",
      title: "Skills",
      hint: exampleCv.sections[4].hint,
      items: "Technical: CAD (Fusion 360), workshop tools, soldering\nSoftware: Excel (formulas and graphs), Python (basic)\nTeamwork: leading a 6-person project team",
    },
    {
      id: "achievements",
      kind: "list",
      title: "Achievements and interests",
      hint: exampleCv.sections[5].hint,
      items: "Gold Industrial Cadets Award\nSTEM ambassador at Year 7 open evenings\nRepairing and restoring old bikes",
    },
  ],
};

const businessCv: Cv = {
  version: 1,
  name: "Jordan Ellis",
  headline: "Sixth-form student applying for business, finance and accountancy degree apprenticeships",
  email: "jordan.ellis@example.com",
  phone: "07700 900789",
  location: "Birmingham",
  links: "linkedin.com/in/jordan-ellis-example",
  sections: [
    {
      id: "profile",
      kind: "text",
      title: "Personal statement",
      hint: exampleCv.sections[0].hint,
      body: "Organised and numerate sixth-form student studying Economics, Maths and Business, applying for a finance degree apprenticeship. As treasurer of my college's Young Enterprise company I managed our accounts and helped turn a profit in our first year. I enjoy working with numbers and explaining them clearly to others. I'm keen to start a professional qualification while gaining real experience in a finance team.",
    },
    {
      id: "education",
      kind: "entries",
      title: "Education",
      hint: exampleCv.sections[1].hint,
      entries: [
        {
          id: "edu-1",
          title: "A levels: Economics (predicted A), Maths (predicted B), Business (predicted A)",
          organisation: "Kingsway College",
          location: "Birmingham",
          dates: "Sep 2025 – Jun 2027",
          bullets: "",
        },
        {
          id: "edu-2",
          title: "GCSEs: 9 subjects at grades 8 to 5, including Maths (7) and English Language (7)",
          organisation: "Kingsway Academy",
          location: "Birmingham",
          dates: "Sep 2020 – Jun 2025",
          bullets: "",
        },
      ],
    },
    {
      id: "experience",
      kind: "entries",
      title: "Experience",
      hint: exampleCv.sections[2].hint,
      entries: [
        {
          id: "exp-1",
          title: "Finance Director (Treasurer)",
          organisation: "Young Enterprise company, Kingsway College",
          location: "Birmingham",
          dates: "Oct 2025 – Present",
          bullets:
            "Managed a £600 budget and kept weekly accounts in Excel\nPresented quarterly figures to a panel of 3 business volunteers\nCut costs by 15% by comparing 4 suppliers",
        },
        {
          id: "exp-2",
          title: "Sales Assistant (part-time)",
          organisation: "City Sports",
          location: "Birmingham",
          dates: "Sep 2024 – Present",
          bullets: "Handled cash and card payments for up to 80 customers a shift\nWon employee of the month twice for customer feedback",
        },
      ],
    },
    {
      id: "skills",
      kind: "list",
      title: "Skills",
      hint: exampleCv.sections[4].hint,
      items: "Excel: formulas, pivot tables and charts\nPresenting: confident presenting to panels and classes\nLanguages: Punjabi (fluent)",
    },
    {
      id: "achievements",
      kind: "list",
      title: "Achievements and interests",
      hint: exampleCv.sections[5].hint,
      items: "Finalist, regional Student Investor Challenge\nVolunteer at a weekly food bank\nFollowing markets and personal finance podcasts",
    },
  ],
};

const blankCv: Cv = {
  version: 1,
  name: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  links: "",
  sections: exampleCv.sections.map((s) =>
    s.kind === "text" ? { ...s, body: "" } : s.kind === "list" ? { ...s, items: "" } : { ...s, entries: [newEntry()] },
  ),
};

export const EXAMPLES: { id: string; label: string; cv: Cv }[] = [
  { id: "software", label: "Software and technology", cv: exampleCv },
  { id: "engineering", label: "Engineering", cv: engineeringCv },
  { id: "business", label: "Business and finance", cv: businessCv },
  { id: "blank", label: "Blank", cv: blankCv },
];
