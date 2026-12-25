import type { ShortProject } from "@/core/content/types";

import {
  brokerOffice as englishBroker,
  projectManagement as englishManagement,
} from "../../en/projects/short";

export const brokerOffice: ShortProject = {
  ...englishBroker,
  name: "ब्रोकर अफिस सुट",
  summary:
    "नेपाल स्टक एक्सचेन्जसँग जोडिएका कामका लागि ब्रोकर कार्यालयका सुविधा: KYC, पोर्टफोलियो व्यवस्थापन, ब्याक अफिस र HRMS।",
  role: "React डेभलपर",
  dates: "मे २०२३ देखि मे २०२४",
};

export const projectManagement: ShortProject = {
  ...englishManagement,
  name: "परियोजना व्यवस्थापन प्रणाली",
  summary: "काम ट्र्याक गर्ने, कागजात राख्ने, स्वीकृति, भूमिका अनुसार पहुँच, सूचना र सन्देश, सबै एउटै ठाउँमा।",
  role: "फ्रन्टएन्ड डेभलपर",
};
