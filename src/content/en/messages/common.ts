export const common = {
  siteName: "Ganesh Bhatt",
  skipToContent: "Skip to content",
  nav: {
    label: "Main",
    home: "Home",
    work: "Work",
    lab: "Lab",
    experience: "Experience",
    skills: "Skills",
    contact: "Contact",
  },
  language: {
    switch: "Switch to Nepali",
  },
  theme: {
    toDark: "Switch to dark theme",
    toLight: "Switch to light theme",
  },
  footer: {
    place: "Kathmandu, Nepal",
    source: "Source code of this site",
    models: "3D models",
    modelCredit: "“{{title}}” by {{author}}",
  },
  project: {
    status: {
      "public-code": "Public code",
      "in-development": "Public code, in development",
      "private-work": "Private work",
      "live-site": "Live website",
    },
    links: {
      source: "Source code",
      npm: "npm package",
      decisions: "Decision records",
      site: "Visit the site",
    },
  },
  notFound: {
    title: "This page does not exist",
    body: "The address may be old or mistyped.",
    home: "Go to the home page",
  },
  error: {
    title: "This page stopped working",
    body: "Reload the page to try again. If it keeps happening, please email me.",
    reload: "Reload the page",
  },
} as const;
