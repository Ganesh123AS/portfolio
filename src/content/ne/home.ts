import type { HomeSource } from "@/core/content/types";

import { experience } from "./experience";
import { projects } from "./projects";

const repository = "https://github.com/Ganesh123AS/portfolio/blob/main";

export const homePage: HomeSource = {
  title: "Ganesh Bhatt, काठमाडौँका फ्रन्टएन्ड डेभलपर",
  description:
    "म React, Next.js र TypeScript मा बैंकिङ, KYC र रेमिट्यान्सका स्क्रिन बनाउँछु। मेरो काम हेर्नुहोस् र डेमो चलाउनुहोस्।",
  sections: [
    {
      kind: "hero",
      id: "top",
      content: {
        headline: "बैंक चल्ने स्क्रिन म बनाउँछु।",
        role: "Ganesh Bhatt, काठमाडौँका फ्रन्टएन्ड डेभलपर",
        proof:
          "साढे तीन वर्षदेखि म React, Next.js र TypeScript मा KYC, रेमिट्यान्स र कोर बैंकिङका इन्टरफेस बनाउँदै आएको छु।",
      },
    },
    {
      kind: "work",
      id: "work",
      content: {
        heading: "छानिएका काम",
        intro:
          "मेरो धेरैजसो काम बैंक र भुक्तानी कम्पनीको हो, त्यसैले त्यसको कोड सार्वजनिक छैन। OrderMesh र दुईवटा लाइब्रेरीको कोड भने तपाईं पढ्न सक्नुहुन्छ।",
        projects,
      },
    },
    {
      kind: "lab",
      id: "lab",
      content: {
        heading: "आफैँ चलाएर हेर्नुहोस्",
        intro:
          "काममा सुल्झाउने समस्याका साना, चल्ने नमुना। यी तपाईंकै ब्राउजरमा चल्छन्। यसको डेटा र “हिमचुली डेमो बैंक” दुवै काल्पनिक हुन्।",
        demos: [
          {
            slug: "kyc-form",
            name: "KYC फारम बिल्डर",
            proves: "तपाईंले टाइप गरेको कुरा नमेटी ग्राहकको डेटाले फारम भर्छ।",
          },
          {
            slug: "maker-checker",
            name: "मेकर र चेकर स्वीकृति",
            proves: "आफ्नै बदलाव आफैँले स्वीकृत गर्न मिल्दैन, र हरेक चरण अभिलेखमा रहन्छ।",
          },
          {
            slug: "live-transactions",
            name: "चलिरहेका कारोबार",
            proves: "जडान टुटे पनि सही रहने तालिका।",
          },
          {
            slug: "nepali-dates",
            name: "नेपाली मितिका औजार",
            proves: "एउटै ठाउँमा दुई पात्रो, अङ्ग्रेजी र नेपालीमा।",
          },
          {
            slug: "serializer",
            name: "सिरियलाइजर परीक्षण",
            proves: "JSON ले के गुमाउँछ, र के फिर्ता आउँछ।",
          },
          {
            slug: "micro-frontend-shell",
            name: "माइक्रो-फ्रन्टएन्ड शेल",
            proves: "एउटा मोड्युल असफल भए पनि बाँकी चलिरहन्छन्।",
          },
        ],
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
          "पृष्ठ, डेमो र फारमका फिल्ड टाइप गरिएका फ्याक्ट्रीबाट आउँछन्। नयाँ प्रकारको खण्ड थपेर त्यसको कम्पोनेन्ट बिर्सिएँ भने बिल्ड रोकिन्छ।",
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
            proof: { label: "OrderMesh", to: "/work/ordermesh" },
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
            proof: { label: "चलिरहेका कारोबारको डेमो", to: "/lab/live-transactions" },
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
            proof: { label: "KYC फारमको डेमो", to: "/lab/kyc-form" },
          },
          {
            name: "तत्काल सञ्चार",
            items: ["WebRTC", "Socket.io", "Firebase पुस नोटिफिकेसन"],
            proof: { label: "भिडियो KYC", to: "/work/account-opening-video-kyc" },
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
      },
    },
  ],
};
