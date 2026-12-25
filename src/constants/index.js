import { mobile, backend, creator, web, javascript, typescript, html, css, reactjs, redux, tailwind, nodejs } from "../assets";
import { mongodb, git, figma, threejs } from "../assets";

export const navLinks = [
  {
    id: "about",
    title: "About",
  },
  {
    id: "work",
    title: "Work",
  },
  {
    id: "contact",
    title: "Contact",
  },
];

const services = [
  {
    title: "UI/UX Designer",
    icon: web,
  },
  {
    title: "React Js Developer",
    icon: mobile,
  },
  {
    title: "Node Js Developer",
    icon: backend,
  },
  {
    title: "Java Developer",
    icon: creator,
  },
];

const technologies = [
  {
    name: "HTML 5",
    icon: html,
  },
  {
    name: "CSS 3",
    icon: css,
  },
  {
    name: "JavaScript",
    icon: javascript,
  },
  {
    name: "TypeScript",
    icon: typescript,
  },
  {
    name: "React JS",
    icon: reactjs,
  },
  {
    name: "Redux Toolkit",
    icon: redux,
  },
  {
    name: "Tailwind CSS",
    icon: tailwind,
  },
  {
    name: "Node JS",
    icon: nodejs,
  },
  {
    name: "MongoDB",
    icon: mongodb,
  },
  {
    name: "Three JS",
    icon: threejs,
  },
  {
    name: "git",
    icon: git,
  },
  {
    name: "figma",
    icon: figma,
  },
  // {
  //   name: "docker",
  //   icon: docker,
  // },
];

const experiences = [
  {
    title: "React Js Developer",
    company_name: "Digihub",
    iconBg: "#383E56",
    date: "March 2023 - present",
    points: [
      "Developing and maintaining web applications using React.js and other related technologies.",
      "Collaborating with cross-functional teams including designers, product managers, and other developers to create high-quality products.",
      "Implementing responsive design and ensuring cross-browser compatibility.",
      "Participating in code reviews and providing constructive feedback to other developers.",
    ],
  },
  {
    title: "Full Stack Developer",
    company_name: "Casper Innovations",
    iconBg: "#E6DEDD",
    date: "Jan 2021 - Feb 2022",
    points: [
      "Developing and maintaining web applications using React.js and other related technologies.",
      "Collaborating with cross-functional teams including designers, product managers, and other developers to create high-quality products.",
      "Implementing responsive design and ensuring cross-browser compatibility.",
      "Participating in code reviews and providing constructive feedback to other developers.",
    ],
  },
  {
    title: "Web Designer",
    company_name: "Broadway Infosys",
    iconBg: "#383E56",
    date: "Jan 2022 - April 2022",
    points: [
      "Developing and maintaining web applications using React.js and other related technologies.",
      "Collaborating with cross-functional teams including designers, product managers, and other developers to create high-quality products.",
      "Implementing responsive design and ensuring cross-browser compatibility.",
      "Participating in code reviews and providing constructive feedback to other developers.",
    ],
  },
  // {
  //   title: "Full stack Developer",
  //   company_name: "",
  //   icon: meta,
  //   iconBg: "#E6DEDD",
  //   date: "Jan 2023 - Present",
  //   points: [
  //     "Developing and maintaining web applications using React.js and other related technologies.",
  //     "Collaborating with cross-functional teams including designers, product managers, and other developers to create high-quality products.",
  //     "Implementing responsive design and ensuring cross-browser compatibility.",
  //     "Participating in code reviews and providing constructive feedback to other developers.",
  //   ],
  // },
];

const testimonials = [
  {
    testimonial:
      "I thought it was impossible to make a website as beautiful as our product, but Rick proved me wrong.",
    name: "Ashok Gautam",
    designation: "CEO",
    company: "Pylon PETN",
    image: "https://img.lovepik.com/free-png/20211211/lovepik-video-teaching-icon-free-vector-illustration-png-image_401498175_wh1200.png",
  },
  {
    testimonial:
      "I've never met a web developer who truly cares about their clients' success like Rick does.",
    name: "Bibek Chaudhary",
    designation: "CEO",
    company: "Casper Innovations",
    image: "https://img.lovepik.com/free-png/20211211/lovepik-video-teaching-icon-free-vector-illustration-png-image_401498175_wh1200.png",
  },
  // {
  //   testimonial:
  //     "After Rick optimized our website, our traffic increased by 50%. We can't thank them enough!",
  //   name: "Lisa Wang",
  //   designation: "CTO",
  //   company: "456 Enterprises",
  //   image: "https://randomuser.me/api/portraits/women/6.jpg",
  // },
];

const projects = [
  {
    name: "OrderMesh",
    description:
      "Multi-tenant commerce operations platform covering orders, inventory, payments and shipping. Built from independent services, event-driven workflows and Next.js microfrontends, with an AI assistant whose every change needs human approval.",
    tags: [
      { name: "nextjs", color: "blue-text-gradient" },
      { name: "kafka", color: "green-text-gradient" },
      { name: "mysql", color: "pink-text-gradient" },
    ],
    source_code_link: "https://github.com/Ganesh123AS/full_stack",
  },
  {
    name: "Nepali Sambat",
    description:
      "React date picker for the Bikram Sambat (B.S.) and Gregorian (A.D.) calendars. Returns the selected date in both formats and is published on npm for apps that need Nepali dates.",
    tags: [
      { name: "react", color: "blue-text-gradient" },
      { name: "typescript", color: "green-text-gradient" },
      { name: "npm", color: "pink-text-gradient" },
    ],
    source_code_link: "https://github.com/Ganesh123AS/nepali-sambat",
  },
  {
    name: "Delite Stringify",
    description:
      "Zero-dependency JSON serializer that keeps the values JSON.stringify loses or rejects, including Date, Map, Set, BigInt, undefined and circular references. Published on npm.",
    tags: [
      { name: "typescript", color: "blue-text-gradient" },
      { name: "nodejs", color: "green-text-gradient" },
      { name: "npm", color: "pink-text-gradient" },
    ],
    source_code_link: "https://github.com/Ganesh123AS/delite",
  },
];

export { services, technologies, experiences, testimonials, projects };
