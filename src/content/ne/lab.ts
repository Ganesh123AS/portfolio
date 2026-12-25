import type { LabContent } from "@/core/content/types";

export const lab: LabContent = {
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
  ],
};
