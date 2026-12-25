import type { HomeSource } from "@/core/content/types";

import { cvFile } from "../cv";
import { experience } from "./experience";
import { projects } from "./projects";

const repository = "https://github.com/Ganesh123AS/portfolio/blob/main";

export const homePage: HomeSource = {
  title: "Ganesh Bhatt, काठमाडौँका फ्रन्टएन्ड डेभलपर",
  description:
    "म React, Next.js र TypeScript मा बैंकिङ, KYC र रेमिट्यान्सका स्क्रिन बनाउँछु। मेरो काम र म कसरी बनाउँछु, हेर्नुहोस्।",
  sections: [
    {
      kind: "hero",
      id: "top",
      content: {
        headline: "बैंक चल्ने स्क्रिन म बनाउँछु।",
        role: "Ganesh Bhatt, काठमाडौँका फ्रन्टएन्ड डेभलपर",
        proof:
          "करिब चार वर्षदेखि म React, Next.js र TypeScript मा KYC, रेमिट्यान्स र कोर बैंकिङका इन्टरफेस बनाउँदै आएको छु।",
        cv: cvFile,
      },
    },
    {
      kind: "work",
      id: "work",
      content: {
        heading: "छानिएका काम",
        intro:
          "बैंक, रेमिट्यान्स, सेयर ब्रोकर र यात्रासम्बन्धी मैले काम गरेका प्रणाली। धेरैजसो कोड निजी छ, त्यसैले म कोड होइन, काम के थियो भन्ने बताउँछु।",
        projects,
      },
    },
    { kind: "experience", id: "experience", content: experience },
    {
      kind: "approach",
      id: "approach",
      content: {
        heading: "म कसरी बनाउँछु",
        body: [
          "यो साइट मैले काममा पालना गर्ने नियममै बनेको छ। कोरलाई React वा नेटवर्कबारे केही थाहा छैन। फिचरहरू साना सम्झौतामा भर पर्छन्, र त्यसको पछाडि के रहने भन्ने एउटै फोल्डरले तय गर्छ।",
          "यस पृष्ठको हरेक खण्ड टाइप गरिएको फ्याक्ट्रीबाट आउँछ। नयाँ प्रकारको खण्ड थपेर त्यसको कम्पोनेन्ट बिर्सिएँ भने टाइप जाँचले रोक्छ।",
          "एउटा टेस्टले हरेक इम्पोर्ट पढ्छ, र कुनै तहले नमिल्ने ठाउँ छोए असफल हुन्छ।",
        ],
        sources: [
          { label: "खण्ड बनाउने फ्याक्ट्री", href: `${repository}/src/factories/section-factory.ts` },
          { label: "आर्किटेक्चर टेस्ट", href: `${repository}/tests/architecture.test.ts` },
          { label: "एउटै फाइलमा सबै रङ", href: `${repository}/src/shared/theme/colors.ts` },
        ],
      },
    },
    {
      kind: "skills",
      id: "skills",
      content: {
        heading: "म प्रयोग गर्ने प्रविधि",
        groups: [
          {
            name: "मुख्य",
            items: [
              "React.js",
              "Next.js",
              "TypeScript",
              "JavaScript (ES6+)",
              "HTML5",
              "CSS3",
              "SCSS",
            ],
            proof: { label: "कोर बैंकिङ", to: "/work/core-banking-shell" },
          },
          {
            name: "इन्टरफेस",
            items: [
              "Tailwind CSS",
              "Material UI",
              "Ant Design",
              "shadcn/ui",
              "Styled Components",
              "Figma बाट UI",
            ],
            proof: { label: "Legal Remit", to: "/work/legal-remit" },
          },
          {
            name: "स्टेट र डेटा",
            items: [
              "TanStack Query",
              "Redux Toolkit",
              "Zustand",
              "Context API",
              "Axios",
              "REST APIs",
            ],
            proof: { label: "कोर बैंकिङ", to: "/work/core-banking-shell" },
          },
          {
            name: "फारम र कार्यप्रवाह",
            items: [
              "Formik",
              "Yup",
              "Zod",
              "डाइनामिक फारम",
              "API बाट फारममा डेटा",
              "कागजात अपलोड",
              "धेरै चरणको स्वीकृति",
              "भूमिका अनुसार पहुँच",
            ],
            proof: { label: "कामना vKYC", to: "/work/account-opening-video-kyc" },
          },
          {
            name: "तत्काल सञ्चार",
            items: ["WebRTC", "Socket.io", "Firebase पुस नोटिफिकेसन"],
            proof: { label: "कामना vKYC", to: "/work/account-opening-video-kyc" },
          },
          {
            name: "औजार",
            items: ["Git", "GitHub र GitLab", "Vite", "Webpack", "npm", "Postman", "CI/CD"],
          },
          {
            name: "ब्याकएन्डको अनुभव",
            items: ["Node.js", "Express.js", "MongoDB", "MySQL", "JWT"],
          },
        ],
      },
    },
    {
      kind: "contact",
      id: "contact",
      content: {
        heading: "मलाई सन्देश पठाउनुहोस्",
        intro: "तपाईं के बनाउँदै हुनुहुन्छ, भन्नुहोस्। तपाईंको सन्देश सिधै मेरो इनबक्समा आउँछ।",
        email: "ganeshbhatt818@gmail.com",
        github: "https://github.com/Ganesh123AS",
        cv: cvFile,
      },
    },
  ],
};
