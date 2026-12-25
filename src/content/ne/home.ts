import type { HomeSource } from "@/core/content/types";

import { cvFile } from "../cv";

export const home: HomeSource = {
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
      kind: "highlights",
      id: "highlights",
      content: {
        heading: "मुख्य काम",
        intro: "मैले काम गरेका बैंकिङ, रेमिट्यान्स, यात्रा र सेयर बजारका प्रणाली।",
      },
    },
  ],
};
