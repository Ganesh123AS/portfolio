import type { HomeSource } from "@/core/content/types";

import { cvFile } from "@/core/profile";

export const home: HomeSource = {
  title: "Ganesh Bhatt | नेपालका React र Next.js फ्रन्टएन्ड डेभलपर",
  description:
    "म Ganesh Bhatt, काठमाडौँका फ्रन्टएन्ड सफ्टवेयर डेभलपर। म React, Next.js र TypeScript मा बैंकिङ, KYC र रेमिट्यान्सका सफ्टवेयर बनाउँछु।",
  sections: [
    {
      kind: "hero",
      id: "top",
      content: {
        headline: "Ganesh Bhatt",
        role: "फ्रन्टएन्ड डेभलपर (React.js, Next.js, TypeScript)",
        profile:
          "म फ्रन्टएन्ड डेभलपर हुँ। करिब चार वर्षदेखि React र Next.js मा काम गर्दै आएको छु, धेरैजसो बैंकिङ, रेमिट्यान्स र ब्रोकर कार्यालयका सफ्टवेयरमा। म प्रायः फारम धेरै हुने स्क्रिन बनाउँछु, जस्तै खाता खोल्ने, KYC, भिडियो प्रमाणीकरण र स्वीकृतिका स्क्रिन। अहिले म Ureka Systems मा माइक्रो-फ्रन्टएन्ड शेल र बैंकिङ मोड्युलमा काम गर्छु। त्यसअघि Legal Remit मा फ्रन्टएन्डको नेतृत्व गरेँ।",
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
