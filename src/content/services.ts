/**
 * Freelance services: websites, automation and software development (D-039).
 * Same rules as the rest of src/content (AGENTS.md): no invented clients, testimonials, results or prices.
 * - "Proof" links only to real case studies in projects.ts; examples of suitable work are labelled as examples.
 * - No prices, response times or guarantees until the owner supplies them.
 */
import { site } from "./site";

export type ServiceSlug = "websites" | "automation" | "development";

export type Service = {
  slug: ServiceSlug;
  /** Short name for nav, rows and labels. */
  name: string;
  /** Full name, as people search for it. */
  title: string;
  /** Where the service lives. Development is a section of /services/, not a page of its own (D-039). */
  href: string;
  /** One line: what it does for the business. */
  outcome: string;
  /** Who it's for, as a short list. */
  audience: string[];
  /** What's on offer: [title, plain-English description]. */
  offers: [title: string, body: string][];
  /** Case studies (projects.ts slugs) that show this kind of work, most relevant first. */
  projects: string[];
  /** Subject and prompts for the pre-filled enquiry email. */
  enquiry: { label: string; subject: string; prompts: string[] };
};

export const services: Service[] = [
  {
    slug: "websites",
    title: "Website design and development",
    name: "Websites",
    href: "/services/websites/",
    outcome: "A fast, clear website that works on any phone and makes it easy for customers to get in touch.",
    audience: ["Small businesses", "Tradespeople", "Consultancies", "Independent professionals", "Service businesses"],
    offers: [
      ["New business websites", "A site that explains what you do, who it's for and how to reach you, written for your customers rather than for search engines."],
      ["Website redesigns", "Keep what works, fix what doesn't: clearer pages, a modern look and the content moved over carefully."],
      ["Mobile improvements", "Most visitors arrive on a phone. Menus, text, buttons and forms that work properly with a thumb."],
      ["Speed and accessibility", "Pages that load quickly and can be used with a keyboard or a screen reader, checked with automated tests."],
      ["Contact forms and integrations", "Enquiries, bookings or quote requests that reach you reliably, connected to the tools you already use."],
      ["Ongoing maintenance", "Updates, fixes and small changes after launch, where we agree it's worth it."],
    ],
    // No website-client case studies yet: the page shows this site's source and the CV's website work instead.
    projects: [],
    enquiry: {
      label: "Website enquiry",
      subject: "Website enquiry",
      prompts: [
        "Your business and what it does:",
        "Your current website, if you have one:",
        "What you'd like the site to do (for example: bring in enquiries, show your work, take bookings):",
        "Any sites you like the look of:",
        "When you'd like it live:",
      ],
    },
  },
  {
    slug: "automation",
    title: "Business process automation",
    name: "Automation",
    href: "/services/automation/",
    outcome: "Repetitive admin handed to software, with people still in charge of the decisions.",
    audience: ["Accounting firms", "Agencies", "Property management", "Any team with repetitive admin"],
    offers: [
      ["Workflow automation", "The steps someone repeats every day or week, run automatically from start to finish."],
      ["Document and invoice processing", "Scanned documents and invoices read, named, checked and filed, with a person reviewing anything uncertain."],
      ["API and software integrations", "Your systems passing data to each other, so nobody copies it between them by hand."],
      ["Spreadsheet and reporting automation", "Imports, checks and recurring reports that build themselves from your existing data."],
      ["Internal dashboards", "One place to see the figures and work queues your team checks every day."],
      ["AI-assisted workflows", "AI for reading and sorting messy input where it genuinely helps, with checks and a human review step."],
    ],
    projects: ["billing-run-automation", "document-intake-pipeline", "glide-apps-xero-integration", "automation-playground"],
    enquiry: {
      label: "Automation enquiry",
      subject: "Automation enquiry",
      prompts: [
        "The process, step by step, and who does it today:",
        "The tools involved (spreadsheets, email, accounting or other systems):",
        "Roughly how often it runs and how long it takes:",
        "What a good outcome would look like:",
      ],
    },
  },
  {
    slug: "development",
    title: "Custom software development",
    name: "Software development",
    href: "/services/#development",
    outcome: "Custom web applications, internal tools and integrations, built to be understood and maintained.",
    audience: ["Businesses outgrowing spreadsheets", "Startups", "Software agencies needing an extra developer"],
    offers: [
      ["Web applications", "Next.js, TypeScript and PostgreSQL (Supabase), deployed on Vercel."],
      ["Internal tools", "Replacing spreadsheets, paper forms and patched-together apps with one system your team can use."],
      ["Integrations", "REST APIs, webhooks, Zapier, Xero, QuickBooks Online and SharePoint Online."],
      ["Low-code where it fits", "Glide apps and Shopify customisation when they're the quicker, cheaper route."],
    ],
    projects: ["facilities-management-app", "glide-apps-xero-integration", "automation-playground"],
    enquiry: {
      label: "Software development enquiry",
      subject: "Software development enquiry",
      prompts: [
        "What you'd like built or extended:",
        "Who will use it, and roughly how many people:",
        "Your current stack or tools, if any:",
        "Timeline and how you'd like to work (project or ongoing):",
      ],
    },
  },
];

/** How a project runs, from first email to handover. Shared by every service page. */
export const engagement: [title: string, body: string][] = [
  ["Enquiry", "You email me about the problem or project. I reply with questions or a time to talk it through."],
  ["Discovery", "We look at how things work today: the steps, the people, the tools and what a good outcome looks like."],
  ["Proposal", "A written proposal with the scope, timeline and cost, plus any running costs of the tools involved, agreed before work starts."],
  ["Build and review", "I build in small steps and show you working versions along the way, so you can steer early."],
  ["Handover", "Documentation, a walkthrough and access to everything that was built. Support afterwards where we agree it."],
];

export function getService(slug: ServiceSlug): Service {
  return services.find((s) => s.slug === slug)!;
}

/** Services whose `projects` include this case study, in service order. */
export function servicesForProject(projectSlug: string): Service[] {
  return services.filter((s) => s.projects.includes(projectSlug));
}

/** A mailto: link with the service's subject and prompts pre-filled. Null when no email is configured. */
export function enquiryHref(service: Service): string | null {
  if (!site.email) return null;
  const body = [`Hi ${site.firstName},`, "", ...service.enquiry.prompts.flatMap((p) => [p, "", ""]), "Thanks,"].join("\r\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(service.enquiry.subject)}&body=${encodeURIComponent(body)}`;
}

// ── /services/websites/ ─────────────────────────────────────────────

/** What a business owner gets, without the jargon. No ranking or conversion promises. */
export const websiteBenefits: [title: string, body: string][] = [
  ["Works on every phone", "Most people will find you on a phone. Text is readable, buttons are easy to tap and nothing spills off the screen."],
  ["Quick to load", "Lightweight pages that open fast, even on a patchy mobile signal."],
  ["Easy for search engines to read", "Proper page titles, descriptions, a sitemap and structured details about your business. Good foundations: nobody can honestly promise a ranking."],
  ["Usable by everyone", "Built to accessibility guidelines (WCAG), so customers who use a keyboard, a screen reader or zoom can still reach you."],
  ["Enquiries that arrive", "Contact forms, click-to-call and email links that are tested, so messages don't go missing."],
  ["No lock-in", "Notes on how the site works and how to update it, and access to everything it runs on."],
];

/** Kinds of project that fit. Illustrations, not past clients: the page labels them that way. */
export const websiteExamples: [title: string, body: string][] = [
  ["A tradesperson's first website", "Services, areas covered, photos of recent jobs and a quote request that lands in your inbox."],
  ["A consultancy redesign", "A dated site rebuilt to look current, with clearer service pages and the old content moved across with care."],
  ["A one-page site for a professional", "Who you are, what you offer and how to book a call. Fast, simple and easy to keep up to date."],
  ["Fixing an existing site on phones", "Menus, forms and layouts that break on a phone, put right without starting again."],
  ["Enquiries straight into your tools", "Form submissions added to a spreadsheet, CRM or booking system instead of being copied by hand."],
];

export const websiteSteps: [title: string, body: string][] = [
  ["Enquiry", "Email me about your business and what you need. I reply with questions or a time to talk."],
  ["Plan and proposal", "We agree the pages, the content you'll provide and what the site must do. You get a written proposal with the scope, timeline and cost."],
  ["Design and build", "I build the site and share a private preview link, so you can check it on your own phone and ask for changes."],
  ["Launch", "The site goes live on your domain with its forms tested, and with redirects from old pages if it replaces a site."],
  ["Handover", "Access to everything, notes on making simple edits, and maintenance afterwards if you'd like it."],
];

export const websiteFaq: [question: string, answer: string][] = [
  ["What will it cost?", "It depends on the number of pages and what the site needs to do. After a short conversation I send a written quote, before any work starts."],
  ["Can you improve my existing site instead?", "Often, yes. Speed, phone layouts, accessibility and forms can usually be fixed without starting again. If a rebuild would make more sense, I'll say so and explain why."],
  ["Who writes the words and provides the photos?", "You know your business best, so the facts come from you. I help shape them into clear pages and tell you what's missing."],
  ["Where will the site be hosted?", "On a reliable host that suits the site. Any running costs, such as the domain and hosting, are listed in the proposal."],
];

// ── /services/automation/ ───────────────────────────────────────────

export type AutomationExample = {
  text: string;
  /** A case study where I did this, or a playground demo of it. Without one it's an example of what's possible. */
  proof?: { href: string; label: string };
};

export const automationExamples: { audience: string; items: AutomationExample[] }[] = [
  {
    audience: "Accounting firms",
    items: [
      { text: "A weekly billing run: CSV exports turned into checked invoices and synced to the accounting system.", proof: { href: "/projects/billing-run-automation/", label: "Done before" } },
      { text: "Scanned documents read, named and filed in the right SharePoint folder.", proof: { href: "/projects/document-intake-pipeline/", label: "Done before" } },
      { text: "Approved card transactions moved into Xero without re-typing.", proof: { href: "/projects/glide-apps-xero-integration/", label: "Done before" } },
    ],
  },
  {
    audience: "Agencies",
    items: [
      { text: "Client onboarding: one form creates the folders, tasks and welcome email." },
      { text: "Monthly client reports gathered from several tools into one spreadsheet or dashboard." },
      { text: "Timesheets checked against budgets, with a weekly summary for account managers." },
    ],
  },
  {
    audience: "Property management",
    items: [
      { text: "Maintenance emails sorted by urgency and routed to the right person, logged in one place.", proof: { href: "/playground/", label: "Similar demo" } },
      { text: "Tenancy documents and safety certificates tracked, with reminders before they expire." },
      { text: "Rent payments matched against the schedule, with arrears flagged for follow-up." },
    ],
  },
  {
    audience: "Any team",
    items: [
      { text: "Expense approvals: submitted, checked against policy, approved and posted.", proof: { href: "/playground/", label: "Demo" } },
      { text: "Invoices read from PDFs, with a person checking any field the software is unsure of.", proof: { href: "/playground/", label: "Demo" } },
      { text: "A recurring spreadsheet report that builds itself and lands in your inbox." },
    ],
  },
];

/** Discovery, proposal, development and handover, in automation terms. */
export const automationSteps: [title: string, body: string][] = [
  ["Discovery", "We map the process as it runs today: each step, who does it, the tools and data involved, how often it runs and how long it takes."],
  ["Proposal", "In writing: what will be automated, what stays with a person, the tools it uses (ideally ones you already pay for), any running costs, the timeline and the price."],
  ["Development", "Built and tested in stages on realistic data, with checks and clear error messages. You see it working before it goes live."],
  ["Handover", "Documentation of how it works and how to recover from a failure, a walkthrough for your team, and support afterwards where we agree it."],
];

/** Every services page, for the sitemap and the e2e route list. Development is a section of /services/. */
export const servicePaths = ["/services/", "/services/websites/", "/services/automation/"] as const;
