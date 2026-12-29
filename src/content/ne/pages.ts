import type { SiteSource } from "@/core/content/types";

import { cvFile, email, github } from "@/core/profile";
import { experience } from "./experience";
import { games } from "./games";
import { lab } from "./lab";
import { projects } from "./projects";

const repository = "https://github.com/Ganesh123AS/portfolio/blob/main";

export const pages: SiteSource["pages"] = {
  work: {
    heading: "काम",
    search: {
      title: "React र Next.js का परियोजना | Ganesh Bhatt",
      description:
        "Ganesh Bhatt का फ्रन्टएन्ड परियोजना: React, Next.js र TypeScript मा बनेका कोर बैंकिङ, भिडियो KYC, रेमिट्यान्स र सेयर ब्रोकरका सफ्टवेयर।",
    },
    intro:
      "बैंक, रेमिट्यान्स, सेयर ब्रोकर र यात्रासम्बन्धी मैले काम गरेका प्रणाली। धेरैजसो कोड निजी छ, त्यसैले म कोड होइन, काम के थियो भन्ने बताउँछु।",
    sections: [
      { kind: "work", id: "projects", content: { heading: "मैले काम गरेका प्रणाली", projects } },
    ],
  },
  lab: {
    heading: "ल्याब",
    search: {
      title: "React डेमो: KYC, स्वीकृति, नेपाली मिति | Ganesh Bhatt",
      description:
        "Ganesh Bhatt का चलाउन मिल्ने React डेमो: KYC फारम, मेकर-चेकर स्वीकृति, चलिरहेका कारोबार, नेपाली मिति र माइक्रो-फ्रन्टएन्ड शेल।",
    },
    intro:
      "मेरो धेरैजसो काम निजी छ, त्यसैले त्यसका केही भाग साना डेमोका रूपमा फेरि बनाएको छु। सबै यहीँ चलाउन सकिन्छ।",
    sections: [{ kind: "lab", id: "demos", content: lab }],
  },
  games: {
    heading: "खेल",
    search: {
      title: "React र Three.js का खेल | Ganesh Bhatt",
      description:
        "Ganesh Bhatt का सात वटा निःशुल्क ब्राउजर खेल: थ्रीडी लडाइँ, टिक-ट्याक-टो, जोडी मिलाउने, अङ्क जोड्ने, सर्प, इँटा फोर्ने र थ्रीडी उडान।",
    },
    intro:
      "React मा बनाएका सात वटा साना खेल, टिक-ट्याक-टोदेखि Three.js को थ्रीडी उडान र लडाइँसम्म। एउटा छान्नुहोस् र खेल्नुहोस्।",
    sections: [{ kind: "games", id: "list", content: games }],
  },
  experience: {
    heading: "अनुभव",
    search: {
      title: "अनुभव, काठमाडौँका React डेभलपर | Ganesh Bhatt",
      description:
        "करिब चार वर्षको React फ्रन्टएन्ड अनुभव: Ureka Systems, Legal Remit, dghub.io र Casper Innovations मा Ganesh Bhatt को काम।",
    },
    intro: "करिब चार वर्षदेखि काठमाडौँमा फ्रन्टएन्ड डेभलपर, धेरैजसो बैंकिङ, रेमिट्यान्स र सेयर ब्रोकरका सफ्टवेयरमा।",
    sections: [{ kind: "experience", id: "jobs", content: experience }],
  },
  skills: {
    heading: "सीप",
    search: {
      title: "React, Next.js र TypeScript सीप | Ganesh Bhatt",
      description:
        "Ganesh Bhatt ले प्रयोग गर्ने फ्रन्टएन्ड प्रविधि: React.js, Next.js, TypeScript, JavaScript, Tailwind CSS, Redux Toolkit, TanStack Query, WebRTC र अन्य।",
    },
    intro: "म प्रयोग गर्ने औजार, कामअनुसार समूहमा। धेरैजसो समूहमा त्यो सीप प्रयोग भएको परियोजनाको लिङ्क छ।",
    sections: [
      {
        kind: "skills",
        id: "tools",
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
              proof: { label: "KYC फारम डेमो", to: "/lab/kyc-form" },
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
        kind: "approach",
        id: "approach",
        content: {
          heading: "म कसरी बनाउँछु",
          body: [
            "यो साइट मैले काममा पालना गर्ने नियममै बनेको छ। कोरलाई React वा नेटवर्कबारे केही थाहा छैन। फिचरहरू साना सम्झौतामा भर पर्छन्, र त्यसको पछाडि के रहने भन्ने एउटै फोल्डरले तय गर्छ।",
            "यस साइटको हरेक खण्ड टाइप गरिएको फ्याक्ट्रीबाट आउँछ। नयाँ प्रकारको खण्ड थपेर त्यसको कम्पोनेन्ट बिर्सिएँ भने टाइप जाँचले रोक्छ।",
            "एउटा टेस्टले हरेक इम्पोर्ट पढ्छ, र कुनै तहले नमिल्ने ठाउँ छोए असफल हुन्छ।",
          ],
          sources: [
            { label: "खण्ड बनाउने फ्याक्ट्री", href: `${repository}/src/factories/section-factory.ts` },
            { label: "आर्किटेक्चर टेस्ट", href: `${repository}/tests/architecture.test.ts` },
            { label: "एउटै फाइलमा सबै रङ", href: `${repository}/src/shared/theme/colors.ts` },
          ],
        },
      },
    ],
  },
  contact: {
    heading: "सम्पर्क",
    search: {
      title: "सम्पर्क, React फ्रन्टएन्ड डेभलपर | Ganesh Bhatt",
      description:
        "जागिर वा परियोजनाबारे काठमाडौँका React र Next.js फ्रन्टएन्ड डेभलपर Ganesh Bhatt लाई सन्देश वा इमेल पठाउनुहोस्, वा CV डाउनलोड गर्नुहोस्।",
    },
    intro: "जागिर, परियोजना वा कुनै प्रश्न छ? यहीँबाट लेख्नुहोस्, इमेल गर्नुहोस् वा मेरो CV डाउनलोड गर्नुहोस्।",
    sections: [
      {
        kind: "contact",
        id: "message",
        content: {
          heading: "मलाई सन्देश पठाउनुहोस्",
          intro: "तपाईं के बनाउँदै हुनुहुन्छ, भन्नुहोस्। तपाईंको सन्देश सिधै मेरो इनबक्समा आउँछ।",
          email,
          github,
          cv: cvFile,
        },
      },
    ],
  },
};
