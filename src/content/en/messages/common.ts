export const common = {
  siteName: "Ganesh Bhatt",
  skipToContent: "Skip to content",
  nav: {
    label: "Main",
    home: "Home",
    work: "Work",
    lab: "Lab",
    games: "Games",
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
  menu: {
    open: "Quick menu",
    search: "Where do you want to go?",
    empty: "Nothing found. Try another word.",
    cv: "Download CV",
    email: "Write me an email",
    github: "Open my GitHub",
    linkedin: "Open my LinkedIn",
  },
  levels: { easy: "Easy", medium: "Medium", advanced: "Advanced" },
  drawer: { open: "Open the menu", title: "Menu", close: "Close the menu" },
  mainSite: {
    label: "Main site",
    text: "My main site is {{address}}",
    open: "Open my main site",
  },
  footer: {
    place: "Kathmandu, Nepal",
    source: "Source code of this site",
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
    part: "This part did not load",
    partBody: "The rest of the page still works. You can try this part again.",
    retry: "Try again",
  },
} as const;
