import type { TranslationOf } from "@/core/translation";

import type { common as english } from "../../en/messages/common";

export const common: TranslationOf<typeof english> = {
  siteName: "Ganesh Bhatt",
  skipToContent: "सीधै मुख्य सामग्रीमा जानुहोस्",
  nav: {
    label: "मुख्य मेनु",
    home: "गृहपृष्ठ",
    work: "काम",
    lab: "ल्याब",
    games: "खेल",
    experience: "अनुभव",
    skills: "सीप",
    contact: "सम्पर्क",
  },
  language: {
    switch: "अङ्ग्रेजीमा हेर्नुहोस्",
  },
  theme: {
    toDark: "अँध्यारो थिम रोज्नुहोस्",
    toLight: "उज्यालो थिम रोज्नुहोस्",
  },
  menu: {
    open: "छिटो मेनु",
    search: "कहाँ जान चाहनुहुन्छ?",
    empty: "केही भेटिएन। अर्को शब्द लेख्नुहोस्।",
    cv: "CV डाउनलोड गर्नुहोस्",
    email: "मलाई इमेल लेख्नुहोस्",
    github: "मेरो GitHub खोल्नुहोस्",
    linkedin: "मेरो LinkedIn खोल्नुहोस्",
  },
  levels: { easy: "सजिलो", medium: "मध्यम", advanced: "गाह्रो" },
  drawer: { open: "मेनु खोल्नुहोस्", title: "मेनु", close: "मेनु बन्द गर्नुहोस्" },
  mainSite: {
    label: "मुख्य साइट",
    text: "मेरो मुख्य साइट {{address}} हो",
    open: "मुख्य साइट खोल्नुहोस्",
  },
  footer: {
    place: "काठमाडौँ, नेपाल",
    source: "यस साइटको सोर्स कोड",
  },
  project: {
    status: {
      "public-code": "सार्वजनिक कोड",
      "in-development": "सार्वजनिक कोड, निर्माणाधीन",
      "private-work": "निजी काम",
      "live-site": "चालु वेबसाइट",
    },
    links: {
      source: "सोर्स कोड",
      npm: "npm प्याकेज",
      decisions: "निर्णयका अभिलेख",
      site: "वेबसाइट हेर्नुहोस्",
    },
  },
  notFound: {
    title: "यो पृष्ठ भेटिएन",
    body: "ठेगाना पुरानो वा गलत टाइप भएको हुन सक्छ।",
    home: "गृहपृष्ठमा जानुहोस्",
  },
  error: {
    title: "यो पृष्ठले काम गर्न छाड्यो",
    body: "फेरि प्रयास गर्न पृष्ठ रिलोड गर्नुहोस्। समस्या दोहोरिए मलाई इमेल गर्नुहोस्।",
    reload: "पृष्ठ रिलोड गर्नुहोस्",
    part: "यो भाग लोड भएन",
    partBody: "पृष्ठको बाँकी भाग चलिरहेको छ। यो भाग फेरि खोलेर हेर्नुहोस्।",
    retry: "फेरि प्रयास गर्नुहोस्",
  },
};
