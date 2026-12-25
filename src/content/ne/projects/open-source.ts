import type { OpenSourceProject } from "@/core/content/types";

import {
  deliteStringify as englishDelite,
  nepaliSambat as englishSambat,
} from "../../en/projects/open-source";

export const nepaliSambat: OpenSourceProject = {
  ...englishSambat,
  summary: "विक्रम संवत् र ग्रेगोरियन मितिका लागि React को मिति छान्ने र रूपान्तरण गर्ने कम्पोनेन्ट।",
  problem:
    "नेपालको आधिकारिक पात्रोका महिना २९ देखि ३२ दिनका हुन्छन् र कुनै सूत्रमा बाँधिँदैनन्, त्यसैले सामान्य मिति छान्ने कम्पोनेन्टले त्यो देखाउन सक्दैन।",
  role: "लेखक",
};

export const deliteStringify: OpenSourceProject = {
  ...englishDelite,
  summary: "JSON ले गुमाउने मान जोगाउने, अरू प्याकेजमा भर नपर्ने सिरियलाइजर।",
  problem:
    "JSON.stringify ले undefined हटाउँछ, NaN लाई null बनाउँछ, Map वा Set खाली गर्छ, र BigInt मा रोकिन्छ।",
  role: "लेखक",
};
