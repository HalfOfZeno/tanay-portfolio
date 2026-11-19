/**
 * All copy lives here. Anything in [BRACKETS] is a placeholder that still
 * needs Tanay's confirmation or asset (see the placeholder register, P1–P11).
 * Rule: no invented numbers. Every figure below is from his resume.
 */

export const site = {
  name: "Tanay Ayiliath",
  handle: "tanay ayiliath",
  role: "Data science & astrophysics",
  headline: ["I fit models", "to young stars."], // P10: draft, needs his OK
  intro:
    "Data Science M.S. student at the University of Oklahoma with a B.S. in Astronomy. I work on statistical modelling, machine learning and the pipelines that turn large datasets into results.",
  openTo: "PhD programs · research positions · data science & quant roles",
  boot: {
    command: "$ tanay --init",
    steps: ["load", "clean", "fit", "plot"],
  },
  nav: [
    { id: "research", label: "research" },
    { id: "projects", label: "projects" },
    { id: "methods", label: "methods" },
    { id: "experience", label: "experience" },
    { id: "cv", label: "cv" },
    { id: "contact", label: "contact" },
  ],
  links: {
    cvPdf: "#cv", // P7
    github: "#", // P9
    linkedin: "#", // P9
    scholar: "#", // P9
  },
} as const;

export const research = {
  index: "01",
  command: "$ open accretion_rates",
  window: "accretion_rates · capstone research · 2025",
  title: "Mass accretion rates of young stellar objects",
  summary: "[2–3 sentences in his words: the question, what the model showed, why it matters]", // P2
  figure:
    "[FIGURE · his accretion-rate fit: log Ṁ against stellar age, triple power law overlaid]", // P1
  facts: [
    { k: "sample", v: "1000+ young stellar objects" },
    { k: "model", v: "Triple power law with stellar age and mass dependencies" },
    { k: "validation", v: "Gaussian distribution fitting, Kolmogorov–Smirnov tests, p-value analysis" },
    { k: "pipeline", v: "Automated cleaning → visualisation → PDF reports (matplotlib, lmfit)" },
    { k: "presented", v: "Undergraduate capstone, Dodge College of Arts and Sciences, OU" },
    { k: "dates", v: "January – December 2025" },
  ],
  method: [
    { step: "ingest", detail: "Young stellar object sample with stellar age and mass" },
    { step: "clean", detail: "Automated cleaning and flagging" },
    { step: "fit", detail: "Triple power law, age and mass dependencies (lmfit)" },
    { step: "validate", detail: "Gaussian distribution fits, Kolmogorov–Smirnov tests, p-values" },
    { step: "report", detail: "Publication-quality figures and PDF reports (matplotlib)" },
  ],
  links: [
    { label: "[Poster PDF]", href: "#" }, // P3
    { label: "[Code]", href: "#" }, // P3
  ],
  advisor: "[Advisor: name]", // P3
};

export const projects = {
  index: "02",
  command: "$ ls projects",
  items: [
    {
      id: "jetbot",
      window: "jetbot_eval · ai course project · 2026",
      title: "Autonomous Jetbot: three vision models, one track",
      body: "Compared three computer-vision models for driving a car around a track, then tuned them for real-time performance to see where each one holds up and where it breaks.",
      media: "[VIDEO · Jetbot runs on the track, one per model]", // P4
      facts: [
        { k: "models", v: "[model 1 · model 2 · model 3]" }, // P5
        { k: "measured", v: "[the metrics he used, his numbers]" }, // P5
        { k: "stack", v: "[framework to confirm]" }, // P5
        { k: "dates", v: "January – May 2026" },
      ],
      placeholder: false,
    },
    {
      id: "project-03",
      window: "[project_03] · [type] · [year]",
      title: "[A quantitative / time-series or ML project]",
      body: "[If he has one, this is the single strongest addition for quant and data-science roles. Otherwise this window is removed.]", // P6
      media: "[FIGURE]",
      facts: [],
      placeholder: true,
    },
  ],
};

export const methods = {
  index: "03",
  command: "$ pip list --methods",
  groups: [
    {
      label: "quantitative",
      items: ["regression analysis", "statistical inference", "hypothesis testing", "data cleaning", "data visualisation", "automated reporting"],
    },
    {
      label: "python",
      items: ["numpy · pandas · scipy", "astropy · lmfit", "scikit-learn", "tensorflow · pytorch", "matplotlib"],
    },
    { label: "also", items: ["sql · r · java", "excel (vba)", "jupyter · vs code", "latex"] },
    {
      label: "coursework",
      items: ["machine learning", "artificial intelligence", "statistical analysis", "analytics & metaheuristics", "algorithm analysis", "database management systems"],
    },
  ],
  cert: "Google AI Essentials Specialisation · Nov 2024",
};

export const experience = {
  index: "04",
  command: "$ tail experience.log",
  items: [
    {
      from: "2025-08",
      to: "2025-12",
      title: "Math tutor · Transformative Tutoring Initiative",
      org: "Jeannine Rainbolt College of Education, University of Oklahoma",
      body: "Used student performance data to tailor Algebra I instruction. Compiled and analysed efficacy data with faculty for institutional reports.",
    },
    {
      from: "2022-01",
      to: "2022-05",
      title: "Data & operations intern · ACB Social Inclusion",
      org: "Arezzo, Italy",
      body: "Maintained and cleaned organisational databases and supported data-driven decisions alongside an international team.",
    },
  ],
};

export const education = {
  index: "05",
  command: "$ cat education",
  degrees: [
    { title: "M.S. Data Science and Analytics", meta: "University of Oklahoma · GPA 3.80 · expected May 2028" },
    { title: "B.S. Astronomy", meta: "University of Oklahoma · December 2025" },
    { title: "IB Diploma", meta: "Mahindra United World College India, Pune · 2019–2021" },
  ],
  honours: [
    "J. Clarence Karcher Endowed Scholarship in Physics, 2025–26",
    "President’s Honor Roll, two semesters",
    "Dean’s Honor Roll, two semesters",
    "Vice President, The United World, Fall 2023 – Spring 2024",
  ],
};

export const contact = {
  index: "06",
  command: "$ mail tanay",
  title: "Get in touch",
  body: "For PhD positions, research groups, and data science or quant roles.",
  email: "[his email, once confirmed]", // P8
  note: "delivers to the contact inbox",
};
