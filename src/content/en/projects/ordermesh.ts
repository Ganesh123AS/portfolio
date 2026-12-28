import type { CaseStudyProject } from "@/core/content/types";

export const ordermesh: CaseStudyProject = {
  tier: "case-study",
  slug: "ordermesh",
  name: "OrderMesh",
  summary:
    "A commerce operations platform for many tenants, built as separately deployed Next.js apps that feel like one product.",
  problem:
    "Orders, stock, payments and shipping each need their own screens and their own release dates, but staff should see one product.",
  status: "in-development",
  role: "Personal project",
  stack: ["TypeScript", "Next.js", "TanStack Query", "Turborepo", "Kafka", "Temporal", "MySQL"],
  links: [
    { kind: "source", href: "https://github.com/Ganesh123AS/full_stack" },
    { kind: "decisions", href: "https://github.com/Ganesh123AS/full_stack/tree/main/docs/adr" },
  ],
  demo: "maker-checker",
  search: {
    title: "OrderMesh: Next.js Multi-Zones Project | Ganesh Bhatt",
    description:
      "A personal project by Ganesh Bhatt: a commerce operations platform built as separately deployed Next.js apps with TypeScript, Turborepo and Kafka.",
  },
  caseStudy: {
    problem: [
      "Commerce staff work across orders, stock, payments, shipping and support. In one large app, each of those waits for the others before it can ship.",
      "I wanted to see whether each area could be built, tested and released alone while the person using it still signs in once and sees one product.",
    ],
    hardestPart: {
      title: "How should several apps appear as one?",
      body: [
        "I compared three ways and wrote the decision down before building it. I chose Next.js Multi-Zones. The shell is the only public address, and it passes each path to the app that owns it.",
        "It has a price. Moving between zones is a full page load, and the shared navigation has to live in a package or the apps drift apart.",
      ],
      options: [
        {
          name: "One app, with folders owned by convention",
          result:
            "Simple, but still one build and one release. A bad deploy takes everything down.",
          isChosen: false,
        },
        {
          name: "Load remote modules at runtime",
          result:
            "Independent, but a remote can fail after the shell has drawn, and versions of React must match.",
          isChosen: false,
        },
        {
          name: "Next.js Multi-Zones",
          result:
            "Each zone deploys and rolls back alone, and a failure is an ordinary failed request.",
          isChosen: true,
        },
      ],
    },
    howItWorks: {
      body: [
        "The access token stays in an HTTP-only cookie. Browser code never receives it. Server routes in each zone read the cookie and call the gateway.",
        "Each zone keeps its rules in a core layer that knows nothing about React or the network. Tests read the imports and fail when a layer reaches somewhere it should not.",
        "The order list asks for news every 3 seconds while an order is still moving, every 30 seconds once all are settled, and not at all in a hidden tab.",
        "The AI assistant cannot change anything by itself. A change becomes a proposal, a person with permission approves it, and every step is recorded.",
      ],
      diagram: {
        summary:
          "The browser talks only to the platform shell. The shell passes requests to a zone. Each zone's server routes call the API gateway, which calls the services.",
        rows: [
          {
            boxes: [{ name: "Browser", note: "Never holds the access token" }],
            leadsTo: "One address",
          },
          {
            boxes: [{ name: "platform-shell", note: "Sign-in, session, navigation" }],
            leadsTo: "Passes the path on",
          },
          {
            boxes: [
              { name: "order-operations", note: "Orders" },
              { name: "ai-console", note: "Assistant and approvals" },
            ],
            leadsTo: "Server routes add the token",
          },
          {
            boxes: [{ name: "API gateway", note: "Permissions and tenant checks" }],
            leadsTo: "Typed contracts",
          },
          { boxes: [{ name: "Services", note: "Orders, stock, payments, shipping and more" }] },
        ],
      },
    },
    whatIWouldChange: [
      "Nine of ten milestones are done. The open one is production readiness, so this is not running in production.",
      "The analytics, support and warehouse portals are placeholders. I would finish one completely before starting the next.",
      "The architecture tests run when someone runs them. They belong in CI, so a broken boundary cannot be merged.",
    ],
  },
};
