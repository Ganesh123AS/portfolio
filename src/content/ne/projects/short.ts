import type { ShortProject } from "@/core/content/types";

import {
  brokerOffice as englishBroker,
  flyLumbini as englishLumbini,
  hrms as englishHrms,
  portfolioManagement as englishPortfolio,
  projectManagement as englishManagement,
} from "../../en/projects/short";

const brokerJob = { role: "React डेभलपर", dates: "मे २०२३ देखि मे २०२४" } as const;

export const flyLumbini: ShortProject = {
  ...englishLumbini,
  name: "फ्लाई लुम्बिनी",
  summary: "उडान, होटल र बिदाका प्याकेजका लागि सार्वजनिक पर्यटन वेबसाइट।",
  role: "फ्रन्टएन्ड डेभलपर",
};

export const brokerOffice: ShortProject = {
  ...englishBroker,
  ...brokerJob,
  name: "ब्रोकर अफिस व्यवस्थापन प्रणाली (BOM)",
  summary:
    "नेपाल स्टक एक्सचेन्जको कारोबारसँग जोडिएका सेयर ब्रोकरका लागि ब्याक अफिस र KYC का स्क्रिन: फारम, डेटा तालिका र स्थिति देखाउने स्क्रिन।",
};

export const portfolioManagement: ShortProject = {
  ...englishPortfolio,
  ...brokerJob,
  name: "पोर्टफोलियो व्यवस्थापन प्रणाली (PMS)",
  summary: "सेयर बजारका लागि पोर्टफोलियो व्यवस्थापन, सेयर ब्रोकरले चलाउने सफ्टवेयरको एक भाग।",
};

export const hrms: ShortProject = {
  ...englishHrms,
  ...brokerJob,
  name: "मानव संसाधन व्यवस्थापन प्रणाली (HRMS)",
  summary: "ब्रोकर कार्यालयकै सफ्टवेयरभित्रका मानव संसाधनका सुविधा।",
};

export const projectManagement: ShortProject = {
  ...englishManagement,
  name: "परियोजना व्यवस्थापन प्रणाली (PMS)",
  summary: "काम, कागजात, स्वीकृति, भूमिका अनुसार पहुँच, सूचना र टोलीको सन्देशका लागि आन्तरिक औजार।",
  role: "फ्रन्टएन्ड डेभलपर",
};
