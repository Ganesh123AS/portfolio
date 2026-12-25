import type { TranslationOf } from "@/core/translation";

import type { home as english } from "../../en/messages/home";

export const home: TranslationOf<typeof english> = {
  hero: {
    seeWork: "मेरो काम हेर्नुहोस्",
    contact: "सम्पर्क गर्नुहोस्",
    computer: "दुई स्क्रिन भएको डेस्कटप कम्प्युटरको थ्रीडी मोडेल। घुमाउन तान्नुहोस्।",
  },
  workflow: {
    bank: "हिमचुली डेमो बैंक",
    title: "खाता खोल्ने आवेदन",
    sample: "नमुना डेटासहितको डेमो",
    progress: "५ मध्ये चरण {{position}}",
    steps: {
      draft: { name: "मस्यौदा", note: "ग्राहकले फारम भर्छन् र कागजात थप्छन्।" },
      submitted: { name: "पेस भयो", note: "आवेदन भिडियो कलको पर्खाइमा छ।" },
      "video-kyc": { name: "भिडियो KYC", note: "कर्मचारीले व्यक्ति र कागजात भिडाएर हेर्छन्।" },
      review: { name: "जाँच", note: "अर्को व्यक्तिले सबै पढेर निर्णय गर्छन्।" },
      approved: { name: "स्वीकृत", note: "खाता खुल्यो। निर्णय अभिलेखमा छ।" },
      rejected: { name: "अस्वीकृत", note: "ग्राहकलाई कारण बताइन्छ, र उनी फेरि आवेदन दिन सक्छन्।" },
    },
    actions: {
      submit: "आवेदन पेस गर्नुहोस्",
      "start-call": "भिडियो कल सुरु गर्नुहोस्",
      "finish-call": "कल टुङ्ग्याउनुहोस्",
      approve: "स्वीकृत गर्नुहोस्",
      reject: "अस्वीकृत गर्नुहोस्",
      restart: "फेरि सुरु गर्नुहोस्",
    },
  },
  work: {
    role: "भूमिका",
    stack: "प्रविधि",
    readCase: "केस स्टडी पढ्नुहोस्",
    tryDemo: "डेमो चलाउनुहोस्",
    otherWork: "अन्य काम",
    status: {
      "public-code": "सार्वजनिक कोड",
      "in-development": "सार्वजनिक कोड, निर्माणाधीन",
      "private-work": "निजी काम",
    },
    links: {
      source: "सोर्स कोड",
      npm: "npm प्याकेज",
      decisions: "निर्णयका अभिलेख",
    },
  },
  lab: {
    open: "डेमो खोल्नुहोस्",
  },
  experience: {
    present: "हालसम्म",
    range: "{{start}} देखि {{end}}",
    more: "थप {{total}} देखाउनुहोस्",
    less: "कम देखाउनुहोस्",
    education: "शिक्षा",
  },
  skills: {
    proof: "यहाँ हेर्नुहोस्:",
  },
  contact: {
    name: "तपाईंको नाम",
    email: "तपाईंको इमेल",
    message: "तपाईंको सन्देश",
    send: "सन्देश पठाउनुहोस्",
    sending: "पठाउँदै",
    sent: "सन्देश पठाइयो",
    sentBody: "धन्यवाद। म {{email}} मा जवाफ दिनेछु।",
    another: "अर्को सन्देश लेख्नुहोस्",
    failed: {
      "rate-limited": "तपाईंले भर्खरै सन्देश पठाउनुभयो। ३० सेकेन्ड पर्खेर फेरि प्रयास गर्नुहोस्।",
      unavailable: "तपाईंको सन्देश गएन। लेखेको कुरा यहीँ छ, त्यसैले फेरि प्रयास गर्न सक्नुहुन्छ।",
      invalid: "चिन्ह लगाइएका फिल्ड जाँच्नुहोस्।",
    },
    fallback: "वा मलाई इमेल गर्नुहोस्:",
    problems: {
      name: "आफ्नो नाम लेख्नुहोस्।",
      email: "name@example.com जस्तो इमेल ठेगाना लेख्नुहोस्।",
      messageShort: "कम्तीमा १० अक्षर लेख्नुहोस्।",
      messageLong: "४,००० अक्षरभन्दा कम लेख्नुहोस्।",
    },
    trap: "यो फिल्ड खाली छोड्नुहोस्",
    direct: "इमेल",
    github: "GitHub",
    earth: "बिस्तारै घुमिरहेको पृथ्वीको थ्रीडी मोडेल।",
  },
};
