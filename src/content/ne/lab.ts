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
      search: {
        title: "KYC फारम बिल्डर | Ganesh Bhatt",
        description:
          "JSON बाट बन्ने React को KYC फारम चलाउनुहोस्। तपाईंले टाइप गरेको नमेटी ग्राहकको डेटाले फारम भर्छ। Ganesh Bhatt को डेमो।",
      },
    },
    {
      slug: "maker-checker",
      name: "मेकर र चेकर स्वीकृति",
      proves: "आफ्नै बदलाव आफैँले स्वीकृत गर्न मिल्दैन, र हरेक चरण अभिलेखमा रहन्छ।",
      search: {
        title: "मेकर र चेकर स्वीकृति | Ganesh Bhatt",
        description:
          "React मा बनेको मेकर-चेकर स्वीकृति: बदलाव पठाउनुहोस्, स्वीकृत वा अस्वीकृत गर्नुहोस्, र हरेक चरणको अभिलेख हेर्नुहोस्। Ganesh Bhatt को डेमो।",
      },
    },
    {
      slug: "live-transactions",
      name: "चलिरहेका कारोबार",
      proves: "जडान टुटे पनि सही रहने तालिका।",
      search: {
        title: "चलिरहेका कारोबार | Ganesh Bhatt",
        description:
          "जडान टुटे पनि सही रहने React को कारोबार तालिका, खोज, फिल्टर र CSV डाउनलोडसहित। Ganesh Bhatt को डेमो।",
      },
    },
    {
      slug: "nepali-dates",
      name: "नेपाली मितिका औजार",
      proves: "एउटै ठाउँमा दुई पात्रो, अङ्ग्रेजी र नेपालीमा।",
      search: {
        title: "नेपाली मितिका औजार | Ganesh Bhatt",
        description:
          "नेपाली मिति छान्नुहोस् र विक्रम संवत् तथा ग्रेगोरियन मिति एकअर्कामा बदल्नुहोस्। Ganesh Bhatt को React डेमो।",
      },
    },
    {
      slug: "serializer",
      name: "सिरियलाइजर परीक्षण",
      proves: "JSON ले के गुमाउँछ, र के फिर्ता आउँछ।",
      search: {
        title: "सिरियलाइजर परीक्षण | Ganesh Bhatt",
        description:
          "JSON.stringify ले undefined, NaN, Map, Set र BigInt कसरी गुमाउँछ, र delite-stringify ले कसरी फिर्ता ल्याउँछ, हेर्नुहोस्। Ganesh Bhatt को डेमो।",
      },
    },
    {
      slug: "micro-frontend-shell",
      name: "माइक्रो-फ्रन्टएन्ड शेल",
      proves: "एउटा मोड्युल असफल भए पनि बाँकी चलिरहन्छन्।",
      search: {
        title: "माइक्रो-फ्रन्टएन्ड शेल | Ganesh Bhatt",
        description:
          "एउटा मोड्युल असफल भए पनि बाँकी चलिरहने React को माइक्रो-फ्रन्टएन्ड शेल चलाउनुहोस्। Ganesh Bhatt को डेमो।",
      },
    },
  ],
};
